import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_SUPER_ADMIN_EMAIL,
  db,
  emailToInviteId,
} from '../lib/firebase';
import { logAuditEvent } from '../lib/cmsService';
import type { AdminInviteRecord, AdminRole, AdminUserRecord } from '../lib/cmsTypes';

interface AuthContextValue {
  user: User | null;
  adminProfile: AdminUserRecord | null;
  role: AdminRole | null;
  authReady: boolean;
  isAuthorizedAdmin: boolean;
  isSuperAdmin: boolean;
  canManageContent: boolean;
  canManageAppointments: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  sendResetLink: (email: string) => Promise<void>;
  changeOwnPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function resolveAdminProfile(firebaseUser: User): Promise<AdminUserRecord | null> {
  const email = (firebaseUser.email ?? '').trim().toLowerCase();
  const verified = firebaseUser.emailVerified;

  if (!email) return null;

  // 1. Check existing /adminUsers/{uid}
  try {
    const userSnap = await getDoc(doc(db, 'adminUsers', firebaseUser.uid));
    if (userSnap.exists()) {
      const data = userSnap.data() as AdminUserRecord;
      if (!data.active) return null;
      await setDoc(
        doc(db, 'adminUsers', firebaseUser.uid),
        { lastLoginAt: serverTimestamp(), updatedAt: serverTimestamp() },
        { merge: true },
      ).catch(() => undefined);
      return { ...data, uid: firebaseUser.uid };
    }
  } catch {
    // Continue to bootstrap/invite checks
  }

  // 2. Bootstrapped Super Admin (verified email match)
  if (verified && email === BOOTSTRAP_SUPER_ADMIN_EMAIL.toLowerCase()) {
    const record: AdminUserRecord = {
      uid: firebaseUser.uid,
      email,
      username: 'sjas-admin',
      displayName: firebaseUser.displayName ?? 'SJAS Super Admin',
      role: 'super_admin',
      active: true,
    };
    await setDoc(doc(db, 'adminUsers', firebaseUser.uid), {
      ...record,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    }).catch(() => undefined);
    return record;
  }

  // 3. Check pending role-based email invitation (verified users only)
  if (verified) {
    try {
      const inviteSnap = await getDoc(doc(db, 'adminInvites', emailToInviteId(email)));
      if (inviteSnap.exists()) {
        const invite = inviteSnap.data() as AdminInviteRecord;
        if (invite.active) {
          const claimed: AdminUserRecord = {
            uid: firebaseUser.uid,
            email,
            username: invite.username ?? email.split('@')[0],
            displayName: invite.displayName ?? firebaseUser.displayName ?? email.split('@')[0],
            role: invite.role,
            active: true,
          };
          await setDoc(doc(db, 'adminUsers', firebaseUser.uid), {
            ...claimed,
            createdAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
          return claimed;
        }
      }
    } catch {
      // Unauthorized or no invite
    }
  }

  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUserRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadForUser = async (firebaseUser: User | null) => {
    setUser(firebaseUser);
    if (!firebaseUser) {
      setAdminProfile(null);
      setAuthReady(true);
      return;
    }
    const profile = await resolveAdminProfile(firebaseUser);
    setAdminProfile(profile);
    if (!profile) {
      setAuthError(
        `This account (${firebaseUser.email ?? 'unknown'}) is not currently authorized for the SJAS Admin Panel. Ask the Super Admin to add your email and role in User Management.`,
      );
    } else {
      setAuthError(null);
    }
    setAuthReady(true);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      void loadForUser(firebaseUser);
    });
    return unsubscribe;
  }, []);

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in is not enabled yet in Firebase Authentication. Sign in with Google above, or enable Email/Password inside Firebase Console → Authentication → Sign-in method.';
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Invalid email address or password. Please verify your credentials and try again.';
    }
    if (msg.includes('auth/user-not-found')) {
      return 'No administrator account exists with that email address.';
    }
    if (msg.includes('auth/too-many-requests')) {
      return 'Too many failed attempts. Please wait a few minutes or reset your password.';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed before completing login.';
    }
    if (msg.includes('auth/requires-recent-login')) {
      return 'For security, please sign out and sign in again before changing your password.';
    }
    return msg;
  };

  const loginWithGoogle = async () => {
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const profile = await resolveAdminProfile(cred.user);
      setAdminProfile(profile);
      if (profile) {
        await logAuditEvent(
          'admin_login',
          `Signed in via Google (${profile.role})`,
          'auth',
          cred.user.uid,
          profile.role,
        );
      }
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setAuthError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const profile = await resolveAdminProfile(cred.user);
      setAdminProfile(profile);
      if (profile) {
        await logAuditEvent(
          'admin_login',
          `Signed in via Email/Password (${profile.role})`,
          'auth',
          cred.user.uid,
          profile.role,
        );
      }
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  };

  const sendResetLink = async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const msg = formatAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const changeOwnPassword = async (currentPassword: string, newPassword: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('No signed-in email/password account detected.');
    }
    try {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
      await logAuditEvent(
        'password_change',
        'Administrator updated account password',
        'auth',
        currentUser.uid,
        adminProfile?.role ?? 'admin',
      );
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const logout = async () => {
    if (user && adminProfile) {
      await logAuditEvent(
        'admin_logout',
        'Administrator signed out',
        'auth',
        user.uid,
        adminProfile.role,
      );
    }
    await signOut(auth);
    setAdminProfile(null);
    setAuthError(null);
  };

  const refreshProfile = async () => {
    if (auth.currentUser) {
      await loadForUser(auth.currentUser);
    }
  };

  const role = adminProfile?.role ?? null;
  const isAuthorizedAdmin = Boolean(user && adminProfile && adminProfile.active);
  const isSuperAdmin = isAuthorizedAdmin && role === 'super_admin';
  const canManageContent = isAuthorizedAdmin && (role === 'super_admin' || role === 'content_manager');
  const canManageAppointments =
    isAuthorizedAdmin && (role === 'super_admin' || role === 'appointment_manager');

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        role,
        authReady,
        isAuthorizedAdmin,
        isSuperAdmin,
        canManageContent,
        canManageAppointments,
        authError,
        clearAuthError: () => setAuthError(null),
        loginWithGoogle,
        loginWithEmail,
        sendResetLink,
        changeOwnPassword,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
