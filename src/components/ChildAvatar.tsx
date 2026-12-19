import { Bird, Cloud, Fish, Heart, Star, Sun } from 'lucide-react';
import { AvatarColor, AvatarIcon } from '../types/bible';

interface ChildAvatarProps {
  color: AvatarColor;
  icon: AvatarIcon;
  size?: 'sm' | 'md' | 'lg';
}

const COLOR_STYLES: Record<AvatarColor, string> = {
  sky: 'bg-sky-100 text-sky-600 border-sky-200',
  amber: 'bg-amber-100 text-amber-600 border-amber-200',
  emerald: 'bg-emerald-100 text-emerald-600 border-emerald-200',
  coral: 'bg-orange-100 text-orange-600 border-orange-200',
  indigo: 'bg-indigo-100 text-indigo-600 border-indigo-200',
  teal: 'bg-teal-100 text-teal-600 border-teal-200',
};

const SIZE_STYLES = {
  sm: { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4' },
  md: { box: 'w-10 h-10 rounded-xl', icon: 'w-5 h-5' },
  lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6' },
};

export function ChildAvatar({ color, icon, size = 'md' }: ChildAvatarProps) {
  const s = SIZE_STYLES[size];
  const colorCls = COLOR_STYLES[color] ?? COLOR_STYLES.sky;
  const IconComp =
    icon === 'star'
      ? Star
      : icon === 'heart'
        ? Heart
        : icon === 'cloud'
          ? Cloud
          : icon === 'bird'
            ? Bird
            : icon === 'fish'
              ? Fish
              : Sun;

  return (
    <span className={`inline-flex items-center justify-center border shrink-0 ${s.box} ${colorCls}`}>
      <IconComp className={s.icon} />
    </span>
  );
}

export const AVATAR_COLORS: AvatarColor[] = ['sky', 'amber', 'emerald', 'coral', 'indigo', 'teal'];
export const AVATAR_ICONS: AvatarIcon[] = ['sun', 'star', 'heart', 'cloud', 'bird', 'fish'];
