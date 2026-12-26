import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, KeyRound, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { BOOTSTRAP_SUPER_ADMIN_EMAIL } from '../lib/firebase';

export function AdminLoginPage() {
  const {
    user,
    isAuthorizedAdmin,
    authError,
    loginWithGoogle,
    loginWithEmail,
    sendResetLink,
    logout,
    clearAuthError,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleGoogle = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await loginWithGoogle();
    } catch {
      // Displayed via authError
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setNotice(null);
    try {
      if (mode === 'forgot') {
        await sendResetLink(email);
        setNotice(`Password reset link sent to ${email.trim()} if an account exists.`);
      } else {
        await loginWithEmail(email, password);
      }
    } catch {
      // Displayed via authError
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1E31] flex flex-col lg:flex-row">
      {/* Left Institutional Brand Column */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between p-12 bg-[#10243A] border-r border-white/10 relative overflow-hidden">
        <div className="architectural-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative z-10">
          <BrandMark variant="dark" />
          <div className="mt-16 max-w-md">
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#C6A46A]">
              Website Administration System
            </p>
            <h1 className="mt-4 font-[var(--font-display)] text-[34px] font-semibold leading-[1.15] text-white">
              Secure Hospital CMS &amp; Operations Portal.
            </h1>
            <p className="mt-5 text-[15px] leading-[1.7] text-slate-300">
              Manage SJAS Super Specialty Hospital pages, doctors, departments, diagnostics,
              appointments, enquiries, gallery media, blog announcements, design tokens, and SEO
              settings from one protected workspace.
            </p>
          </div>
        </div>

        <div className="relative z-10 pt-8 border-t border-white/10 flex items-start gap-3 text-[12.5px] text-slate-300">
          <ShieldCheck className="w-5 h-5 text-[#C6A46A] shrink-0 mt-0.5" strokeWidth={1.6} />
          <p className="leading-relaxed">
            Protected by Firebase Authentication and role-based Firestore security rules. No
            default public passwords exist in frontend code.
          </p>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="flex-1 bg-[#F5F7FA] flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <BrandMark variant="light" />
          </div>

          <div className="bg-white border border-[#10243A]/12 rounded-[6px] shadow-[0_12px_40px_rgba(16,36,58,0.08)] p-7 sm:p-9">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#687786] hover:text-[#10243A] mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Public Website
            </Link>

            <h2 className="font-[var(--font-display)] text-[24px] font-semibold text-[#10243A]">
              {mode === 'forgot' ? 'Reset Admin Password' : 'Administrator Sign In'}
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#687786]">
              Authorized SJAS personnel only. Initial Super Admin:{' '}
              <span className="font-medium text-[#10243A]">{BOOTSTRAP_SUPER_ADMIN_EMAIL}</span>
            </p>

            {user && !isAuthorizedAdmin && (
              <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-[4px] space-y-3">
                <div className="flex items-start gap-2.5 text-[13px] text-amber-900">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <p>
                    Signed in as <strong>{user.email}</strong>, which does not yet have an active
                    admin role.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#10243A] underline cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out and switch account
                </button>
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-[4px] flex items-start gap-2.5 text-[12.5px] text-red-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <p className="leading-relaxed">{authError}</p>
              </div>
            )}

            {notice && (
              <div className="mt-5 p-3.5 bg-[#EAF1F6] border border-[#4B9995]/40 rounded-[4px] text-[12.5px] text-[#10243A]">
                {notice}
              </div>
            )}

            {/* Primary Google Sign-In */}
            {mode === 'login' && (
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogle}
                className="mt-6 w-full h-11 px-4 flex items-center justify-center gap-3 bg-[#10243A] hover:bg-[#173451] disabled:opacity-60 text-white font-semibold text-[13px] rounded-[4px] transition-colors cursor-pointer"
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"
                    />
                  </svg>
                )}
                Continue with Google
              </button>
            )}

            <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-[#687786]">
              <span className="h-px flex-1 bg-[#10243A]/10" />
              <span>{mode === 'forgot' ? 'Password Recovery' : 'Or Email & Password'}</span>
              <span className="h-px flex-1 bg-[#10243A]/10" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#10243A] mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sjashospitals.com"
                  className="w-full h-11 px-3.5 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:bg-white focus:border-[#C6A46A] focus:outline-none"
                />
              </div>

              {mode === 'login' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="admin-password"
                      className="text-[11.5px] font-semibold tracking-[0.06em] uppercase text-[#10243A]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        clearAuthError();
                        setNotice(null);
                        setMode('forgot');
                      }}
                      className="text-[12px] text-[#4B9995] hover:text-[#10243A] cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-11 px-3.5 bg-[#F5F7FA] border border-[#10243A]/15 rounded-[4px] text-[14px] text-[#10243A] focus:bg-white focus:border-[#C6A46A] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#C6A46A] hover:bg-[#B39054] disabled:opacity-60 text-[#10243A] font-semibold text-[13px] tracking-[0.06em] uppercase rounded-[4px] transition-colors cursor-pointer"
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                {mode === 'forgot' ? 'Send Reset Email' : 'Sign In with Password'}
              </button>

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    clearAuthError();
                    setNotice(null);
                    setMode('login');
                  }}
                  className="w-full text-[12.5px] text-[#687786] hover:text-[#10243A] py-1 cursor-pointer"
                >
                  Return to Sign In
                </button>
              )}
            </form>

            <p className="mt-6 pt-4 border-t border-[#10243A]/8 text-[11.5px] leading-relaxed text-[#687786]">
              Note: Email/Password accounts require enabling the Email/Password provider inside
              Firebase Console → Authentication → Sign-in method. Google Sign-In works immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
