import { useState } from 'react';
import { Lock, Moon, Sun, Sunrise } from 'lucide-react';
import { checkParentPin, pinErrorMessage } from '../lib/crypto';
import { t, useLang } from '../i18n';

interface ScreenTimeGateProps {
  reason: 'limit' | 'bedtime' | 'early';
  childName: string;
  dailyLimitMinutes: number;
  wakeHour: number;
  bedtimeHour: number;
  parentPinHash: string;
  onUnlockMoreTime: () => void;
  onOpenParents: () => void;
}

function formatHour(hour: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${period}`;
}

export function ScreenTimeGate({
  reason,
  childName,
  dailyLimitMinutes,
  wakeHour,
  bedtimeHour,
  parentPinHash,
  onUnlockMoreTime,
  onOpenParents,
}: ScreenTimeGateProps) {
  useLang();
  const [showPin, setShowPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await checkParentPin(pinInput, parentPinHash);
    setPinInput('');
    if (result.ok) {
      setError('');
      onUnlockMoreTime();
    } else {
      // Children see this screen, so it never reveals the starting PIN.
      setError(pinErrorMessage(result, t('That PIN did not match. Ask a grown-up for help.')));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-sky-950/60 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-xl border border-slate-200 animate-pop-in">
        <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-amber-100 flex items-center justify-center animate-float-gentle">
          {reason === 'bedtime' ? (
            <Moon className="w-8 h-8 text-indigo-600" />
          ) : reason === 'early' ? (
            <Sunrise className="w-8 h-8 text-amber-600" />
          ) : (
            <Sun className="w-8 h-8 text-amber-500" />
          )}
        </div>

        <h2 className="font-display text-2xl font-bold text-slate-900 mb-3 text-balance">
          {reason === 'bedtime'
            ? t('Good night, {name}!', { name: childName })
            : reason === 'early'
              ? t('Rise and shine soon, {name}!', { name: childName })
              : t('Great reading today, {name}!', { name: childName })}
        </h2>

        <p className="text-slate-600 text-base leading-relaxed mb-6">
          {reason === 'bedtime'
            ? t('Reading hours ended at {end}. Your Bible stories will open again at {start}!', { end: formatHour(bedtimeHour), start: formatHour(wakeHour) })
            : reason === 'early'
              ? t('Story time opens at {start} (allowed hours: {start} – {end}). Come back soon!', { start: formatHour(wakeHour), end: formatHour(bedtimeHour) })
              : t('You finished your {n} minutes of Bible story time for today. Time to stretch, play, and come back tomorrow!', { n: dailyLimitMinutes })}
        </p>

        {!showPin ? (
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => setShowPin(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 text-white font-semibold text-sm hover:bg-sky-700 transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {reason === 'limit' ? t('Grown-Up: Add 15 Min') : t('Grown-Up: Unlock Now')}
            </button>
            <button
              type="button"
              onClick={onOpenParents}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-100 text-slate-800 font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {t('Parent Controls')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleUnlock} className="space-y-3 text-left">
            <label htmlFor="gate-pin" className="block text-sm font-semibold text-slate-700">
              {t('Enter 4-digit parent PIN')}
            </label>
            <input
              id="gate-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center text-lg tracking-widest tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
              autoFocus
            />
            {error && <p className="text-sm text-orange-700">{error}</p>}
            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                {reason === 'limit' ? t('Unlock 15 Min') : t('Unlock App')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPin(false);
                  setError('');
                  setPinInput('');
                }}
                className="px-4 py-3 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm hover:bg-slate-200 transition-colors cursor-pointer"
              >
                {t('Cancel')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
