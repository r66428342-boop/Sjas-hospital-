import {
  Accessibility,
  Activity,
  Baby,
  Bone,
  Brain,
  Droplets,
  Heart,
  HeartPulse,
  Ribbon,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TestTube2,
  Users,
  Wind,
} from 'lucide-react';
import type { SpecialityItem } from '../data/hospitalData';

interface SpecialityIconProps {
  iconKey: SpecialityItem['iconKey'];
  className?: string;
}

export function SpecialityIcon({ iconKey, className = 'w-5 h-5' }: SpecialityIconProps) {
  switch (iconKey) {
    case 'heart':
      return <HeartPulse className={className} strokeWidth={1.6} />;
    case 'heartPulse':
      return <Heart className={className} strokeWidth={1.6} />;
    case 'brain':
      return <Brain className={className} strokeWidth={1.6} />;
    case 'bone':
      return <Bone className={className} strokeWidth={1.6} />;
    case 'baby':
      return <Baby className={className} strokeWidth={1.6} />;
    case 'users':
      return <Users className={className} strokeWidth={1.6} />;
    case 'stethoscope':
      return <Stethoscope className={className} strokeWidth={1.6} />;
    case 'activity':
      return <Activity className={className} strokeWidth={1.6} />;
    case 'shield':
      return <ShieldCheck className={className} strokeWidth={1.6} />;
    case 'droplets':
      return <Droplets className={className} strokeWidth={1.6} />;
    case 'scissors':
      return <Scissors className={className} strokeWidth={1.6} />;
    case 'ribbon':
      return <Ribbon className={className} strokeWidth={1.6} />;
    case 'wind':
      return <Wind className={className} strokeWidth={1.6} />;
    case 'testTube':
      return <TestTube2 className={className} strokeWidth={1.6} />;
    case 'accessibility':
      return <Accessibility className={className} strokeWidth={1.6} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.6} />;
  }
}
