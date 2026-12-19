import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Heart,
  Loader2,
  Moon,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { playChimeSound } from '../lib/pageSound';
import { speakTextOnce, SpeechController } from '../lib/speak';
import { getTodayKey } from '../lib/storage';
import { NarrationVoice } from '../types/bible';
import { canReadAloud, t, useLang, type Lang } from '../i18n';

interface PrayerChip {
  id: string;
  label: string;
  phrase: string;
}

const THANK_YOU_OPTIONS: PrayerChip[] = [
  { id: 'family', label: 'My Family', phrase: 'my loving family' },
  { id: 'friends', label: 'Kind Friends', phrase: 'my kind friends' },
  { id: 'bed', label: 'Cozy Bed', phrase: 'my warm, cozy bed' },
  { id: 'food', label: 'Yummy Food', phrase: 'good food to eat' },
  { id: 'play', label: 'Fun Playtime', phrase: 'laughing and playing today' },
  { id: 'pets', label: 'Animals & Pets', phrase: 'cuddly animals and pets' },
  { id: 'stories', label: 'Bible Stories', phrase: 'wonderful Bible stories' },
  { id: 'stars', label: 'Moon & Stars', phrase: 'the pretty moon and stars' },
];

const BLESS_OPTIONS: PrayerChip[] = [
  { id: 'parents', label: 'Mom & Dad', phrase: 'Mom and Dad' },
  { id: 'siblings', label: 'Brothers & Sisters', phrase: 'my brothers and sisters' },
  { id: 'grandparents', label: 'Grandparents', phrase: 'my grandparents' },
  { id: 'teachers', label: 'Teachers', phrase: 'my teachers and helpers' },
  { id: 'neighbors', label: 'Neighbors', phrase: 'our neighbors and friends' },
  { id: 'sad', label: 'Anyone Sad', phrase: 'anyone feeling sad tonight' },
];

const WISH_OPTIONS: PrayerChip[] = [
  { id: 'sleep', label: 'Peaceful Sleep', phrase: 'safe, peaceful dreams all night long' },
  { id: 'kind', label: 'Kind Heart', phrase: 'a gentle, kind heart tomorrow' },
  { id: 'brave', label: 'Brave Steps', phrase: 'courage whenever something feels big' },
  { id: 'helper', label: 'Helping Hands', phrase: 'happy eyes to spot ways to help others' },
];

const PRAYER_STORAGE_KEY = 'sunbeam_bedtime_prayers_v1';

interface PrayerLogMap {
  [childId: string]: {
    count: number;
    lastDateKey: string;
  };
}

function loadPrayerStats(childId: string): { count: number; prayedTonight: boolean } {
  try {
    const raw = window.localStorage.getItem(PRAYER_STORAGE_KEY);
    if (!raw) return { count: 0, prayedTonight: false };
    const map = JSON.parse(raw) as PrayerLogMap;
    const entry = map[childId];
    if (!entry) return { count: 0, prayedTonight: false };
    return {
      count: entry.count || 0,
      prayedTonight: entry.lastDateKey === getTodayKey(),
    };
  } catch {
    return { count: 0, prayedTonight: false };
  }
}

function recordPrayerSaid(childId: string): { count: number; prayedTonight: boolean } {
  const today = getTodayKey();
  try {
    const raw = window.localStorage.getItem(PRAYER_STORAGE_KEY);
    const map = (raw ? JSON.parse(raw) : {}) as PrayerLogMap;
    const prev = map[childId];
    const nextCount = prev?.lastDateKey === today ? prev.count : (prev?.count ?? 0) + 1;
    map[childId] = { count: nextCount, lastDateKey: today };
    window.localStorage.setItem(PRAYER_STORAGE_KEY, JSON.stringify(map));
    return { count: nextCount, prayedTonight: true };
  } catch {
    return { count: 1, prayedTonight: true };
  }
}

/** Chip labels and prayer phrases in Luganda and Kiswahili, by chip id: [label, phrase]. */
const PRAYER_WORDS: Record<'lg' | 'sw', Record<string, [string, string]>> = {
  lg: {
    family: ['Amaka Gange', 'amaka gange ag’okwagala'],
    friends: ['Mikwano Egy’ekisa', 'mikwano gyange egy’ekisa'],
    bed: ['Ekitanda Ekirungi', 'ekitanda kyange ekirungi eky’ebbugumu'],
    food: ['Emmere Ewooma', 'emmere ennungi gye ndya'],
    play: ['Okuzannya', 'okuseka n’okuzannya leero'],
    pets: ['Ensolo', 'ensolo ennungi'],
    stories: ['Engero za Bayibuli', 'engero za Bayibuli ennungi'],
    stars: ['Omwezi n’Emmunyeenye', 'omwezi n’emmunyeenye ennungi'],
    parents: ['Maama ne Taata', 'Maama ne Taata'],
    siblings: ['Baganda Bange', 'baganda bange ne bannyinaze'],
    grandparents: ['Bajjajja', 'bajjajja bange'],
    teachers: ['Abasomesa', 'abasomesa bange n’abayambi'],
    neighbors: ['Baliraanwa', 'baliraanwa baffe ne mikwano'],
    sad: ['Abanakuwavu', 'buli muntu anakuwavu ekiro kino'],
    sleep: ['Otulo Otulungi', 'otulo otulungi n’ebirooto eby’emirembe ekiro kyonna'],
    kind: ['Omutima Omulungi', 'omutima omuteefu era ogw’ekisa enkya'],
    brave: ['Obuvumu', 'obuvumu buli lwe wabaawo ekintu ekinene'],
    helper: ['Emikono Egiyamba', 'amaaso amasanyufu okulaba engeri y’okuyamba abalala'],
  },
  sw: {
    family: ['Familia Yangu', 'familia yangu yenye upendo'],
    friends: ['Marafiki Wema', 'marafiki zangu wema'],
    bed: ['Kitanda Kizuri', 'kitanda changu chenye joto'],
    food: ['Chakula Kitamu', 'chakula kizuri cha kula'],
    play: ['Kucheza', 'kucheka na kucheza leo'],
    pets: ['Wanyama', 'wanyama wazuri'],
    stories: ['Hadithi za Biblia', 'hadithi nzuri za Biblia'],
    stars: ['Mwezi na Nyota', 'mwezi na nyota nzuri'],
    parents: ['Mama na Baba', 'Mama na Baba'],
    siblings: ['Kaka na Dada', 'kaka na dada zangu'],
    grandparents: ['Babu na Bibi', 'babu na bibi yangu'],
    teachers: ['Walimu', 'walimu wangu na wasaidizi'],
    neighbors: ['Majirani', 'majirani na marafiki zetu'],
    sad: ['Wenye Huzuni', 'kila mwenye huzuni usiku huu'],
    sleep: ['Usingizi Mtamu', 'ndoto salama za amani usiku mzima'],
    kind: ['Moyo Mwema', 'moyo mpole na mwema kesho'],
    brave: ['Ujasiri', 'ujasiri kila jambo linapoonekana kubwa'],
    helper: ['Mikono ya Msaada', 'macho ya furaha ya kuona njia za kuwasaidia wengine'],
  },
};

function localChip(chip: PrayerChip, lang: Lang): PrayerChip {
  const w = lang === 'en' ? undefined : PRAYER_WORDS[lang][chip.id];
  return w ? { ...chip, label: w[0], phrase: w[1] } : chip;
}

function joinNatural(items: string[], lang: Lang): string {
  const and = lang === 'lg' ? 'ne' : lang === 'sw' ? 'na' : 'and';
  if (items.length === 0) return lang === 'lg' ? 'ebirabo byo byonna ebirungi' : lang === 'sw' ? 'zawadi zako zote nzuri' : 'all Your good gifts';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${and} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}${lang === 'en' ? ',' : ''} ${and} ${items[items.length - 1]}`;
}

function composePrayer(lang: Lang, thanks: string[], bless: string, wish: string, name: string): string {
  if (lang === 'lg') {
    return `Katonda omwagalwa, weebale okubeera nange leo. Weebale nnyo olw’ebintu bino: ${joinNatural(thanks, lang)}. Nkwegayiridde, wa omukisa ${bless} mu kwagala kwo ekiro kino. Nkwegayiridde mpa ${wish}. Weebale okwagala ${name} emirembe gyonna. Amiina!`;
  }
  if (lang === 'sw') {
    return `Mungu mpendwa, asante kwa kukaa pamoja nami leo. Asante sana kwa ${joinNatural(thanks, lang)}. Tafadhali, bariki ${bless} kwa upendo wako usiku wa leo. Tafadhali nipe ${wish}. Asante kwa kumpenda ${name} milele. Amina!`;
  }
  return `Dear God, thank You for staying right beside me today. Thank You so much for ${joinNatural(
    thanks,
    lang
  )}. Please wrap ${bless} in Your warm love tonight. Please give me ${wish}. Thank You for loving ${name} forever. Amen!`;
}

interface BedtimePrayerModalProps {
  childId: string;
  childName: string;
  voice: NarrationVoice;
  soundEnabled: boolean;
  onClose: () => void;
}

export function BedtimePrayerModal({
  childId,
  childName,
  voice,
  soundEnabled,
  onClose,
}: BedtimePrayerModalProps) {
  const lang = useLang();
  const thankOptions = THANK_YOU_OPTIONS.map((o) => localChip(o, lang));
  const blessOptions = BLESS_OPTIONS.map((o) => localChip(o, lang));
  const wishOptions = WISH_OPTIONS.map((o) => localChip(o, lang));
  const [selectedThanks, setSelectedThanks] = useState<string[]>(['family', 'bed']);
  const [selectedBless, setSelectedBless] = useState<string>('parents');
  const [selectedWish, setSelectedWish] = useState<string>('sleep');
  const [saidAmen, setSaidAmen] = useState(false);
  const [stats, setStats] = useState(() => loadPrayerStats(childId));
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const speechRef = useRef<SpeechController | null>(null);

  useEffect(() => {
    setStats(loadPrayerStats(childId));
    return () => {
      speechRef.current?.stop();
    };
  }, [childId]);

  const toggleThank = (id: string) => {
    setSaidAmen(false);
    setSelectedThanks((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
    if (soundEnabled) playChimeSound('pop');
  };

  const composedPrayer = useMemo(() => {
    const pick = (list: PrayerChip[], id: string) => localChip(list.find((o) => o.id === id) ?? list[0], lang).phrase;
    const thanksPhrases = selectedThanks.map((id) => pick(THANK_YOU_OPTIONS, id));
    return composePrayer(lang, thanksPhrases, pick(BLESS_OPTIONS, selectedBless), pick(WISH_OPTIONS, selectedWish), childName);
  }, [selectedThanks, selectedBless, selectedWish, childName, lang]);

  const handleToggleSpeak = () => {
    if (audioState !== 'idle') {
      speechRef.current?.stop();
      speechRef.current = null;
      setAudioState('idle');
      return;
    }
    speechRef.current = speakTextOnce(composedPrayer, voice, setAudioState);
  };

  const handleAmen = () => {
    speechRef.current?.stop();
    setAudioState('idle');
    const updated = recordPrayerSaid(childId);
    setStats(updated);
    setSaidAmen(true);
    if (soundEnabled) playChimeSound('win');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('Guided Bedtime Prayer Picker')}
      className="no-print fixed inset-0 z-50 bg-[#0D111F]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl rounded-3xl border border-amber-300/25 bg-gradient-to-b from-[#1A2036] to-[#231B14] text-amber-50 shadow-2xl p-5 sm:p-7 space-y-6 my-auto">
        <button
          type="button"
          onClick={() => {
            speechRef.current?.stop();
            onClose();
          }}
          aria-label={t('Close bedtime prayer')}
          className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-white/10 text-amber-100 flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <header className="space-y-1.5 pr-12">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-amber-300">
            <Moon className="w-4 h-4 fill-amber-300/70" />
            {t('Goodnight Prayer Picker')}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t('Say Thank You Before Sleep')}
          </h2>
          <p className="text-sm text-amber-100/75">
            {t('Tap your favorite choices to build a gentle bedtime prayer for {name}.', { name: childName })}
          </p>
        </header>

        {/* Step 1: Thank-you picker */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {t('1. Pick up to 3 things you are thankful for:')}
            </span>
            <span className="tabular-nums text-amber-300/80">{t('{n}/3 picked', { n: selectedThanks.length })}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {thankOptions.map((opt) => {
              const active = selectedThanks.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleThank(opt.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
                    active
                      ? 'bg-amber-400 border-amber-300 text-slate-950 shadow-xs'
                      : 'bg-white/5 border-white/15 text-amber-100 hover:bg-white/10'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Bless someone */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-amber-200 inline-flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5" />
            {t('2. Ask God to bless:')}
          </p>
          <div className="flex flex-wrap gap-2">
            {blessOptions.map((opt) => {
              const active = selectedBless === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSaidAmen(false);
                    setSelectedBless(opt.id);
                    if (soundEnabled) playChimeSound('pop');
                  }}
                  className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
                    active
                      ? 'bg-sky-300 border-sky-200 text-slate-950'
                      : 'bg-white/5 border-white/15 text-amber-100 hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Heart wish */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-amber-200 inline-flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5" />
            {t('3. Choose one bedtime wish:')}
          </p>
          <div className="flex flex-wrap gap-2">
            {wishOptions.map((opt) => {
              const active = selectedWish === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSaidAmen(false);
                    setSelectedWish(opt.id);
                    if (soundEnabled) playChimeSound('pop');
                  }}
                  className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
                    active
                      ? 'bg-emerald-300 border-emerald-200 text-slate-950'
                      : 'bg-white/5 border-white/15 text-amber-100 hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Composed Prayer Card */}
        <div className="rounded-2xl border border-amber-300/30 bg-black/25 p-5 space-y-4">
          <p className="font-display text-lg sm:text-xl leading-relaxed text-amber-50">
            &ldquo;{composedPrayer}&rdquo;
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {canReadAloud(lang) ? <button
              type="button"
              onClick={handleToggleSpeak}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-amber-100 text-sm font-semibold hover:bg-white/20 transition-colors cursor-pointer min-h-[44px]"
            >
              {audioState === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : audioState === 'playing' ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              {audioState === 'playing' ? t('Stop Reading') : t('Read Prayer Aloud')}
            </button> : <span />}

            <button
              type="button"
              onClick={handleAmen}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm active:scale-95 transition-all cursor-pointer min-h-[44px] ${
                saidAmen
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              }`}
            >
              <Star className={`w-4 h-4 ${saidAmen ? 'fill-slate-950' : 'fill-current'}`} />
              {saidAmen ? t('Sweet Dreams! (Amen Saved)') : t('Amen! Goodnight')}
            </button>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200/80">
          <span className="tabular-nums">
            {stats.count > 0
              ? t(stats.count === 1 ? '{name} has said {n} bedtime prayer!' : '{name} has said {n} bedtime prayers!', { name: childName, n: stats.count })
              : t('Tap Amen after praying together to light up a bedtime star.')}
          </span>
          {stats.prayedTonight && (
            <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
              <Check className="w-3.5 h-3.5" />
              {t('Prayed tonight')}
            </span>
          )}
        </footer>
      </div>
    </div>
  );
}
