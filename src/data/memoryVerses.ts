import { onLanguageContent } from '../i18n';
import { toSegments, VERSES_LG, VERSES_SW } from '../i18n/verses';

export interface MemoryVerseSegment {
  type: 'text' | 'blank';
  value: string; // text chunk OR the exact target word when type === 'blank'
  hint?: string;
}

export interface WeeklyMemoryVerse {
  id: string;
  storyId: string;
  reference: string;
  fullText: string;
  themeLabel: string;
  segments: MemoryVerseSegment[];
  distractors: string[];
  encouragement: string;
  stickerId: string;
}

const EN_VERSES: WeeklyMemoryVerse[] = [
  {
    id: 'creation',
    storyId: 'creation',
    reference: 'Genesis 1:31',
    fullText: 'God looked at everything He made, and it was very good!',
    themeLabel: 'God’s Wonderful World',
    segments: [
      { type: 'text', value: 'God looked at everything He' },
      { type: 'blank', value: 'made', hint: 'Rhymes with "played" — what God created!' },
      { type: 'text', value: ', and it was' },
      { type: 'blank', value: 'very', hint: 'Means "super" or "really"!' },
      { type: 'blank', value: 'good', hint: 'The opposite of bad!' },
      { type: 'text', value: '!' },
    ],
    distractors: ['sleepy', 'tiny', 'loud'],
    encouragement: 'Hooray! God looked at everything He made, and smiled because it was very good.',
    stickerId: 'verse-seed',
  },
  {
    id: 'noahs-ark',
    storyId: 'noahs-ark',
    reference: 'Genesis 9:13',
    fullText: 'I have put My rainbow in the clouds as a sign of My promise.',
    themeLabel: 'Keeping Promises',
    segments: [
      { type: 'text', value: 'I have put My' },
      { type: 'blank', value: 'rainbow', hint: 'A colorful arch in the sky after rain!' },
      { type: 'text', value: 'in the' },
      { type: 'blank', value: 'clouds', hint: 'Fluffy white puffs floating up high!' },
      { type: 'text', value: 'as a sign of My' },
      { type: 'blank', value: 'promise', hint: 'A special word you always keep!' },
      { type: 'text', value: '.' },
    ],
    distractors: ['bicycle', 'pillow', 'acorn'],
    encouragement: 'Awesome! Every rainbow reminds us that God always keeps His promises.',
    stickerId: 'verse-rainbow-trophy',
  },
  {
    id: 'david-goliath',
    storyId: 'david-goliath',
    reference: 'Joshua 1:9',
    fullText: 'I can be strong and brave because the Lord my God is with me.',
    themeLabel: 'Being Brave',
    segments: [
      { type: 'text', value: 'I can be' },
      { type: 'blank', value: 'strong', hint: 'The opposite of weak!' },
      { type: 'text', value: 'and' },
      { type: 'blank', value: 'brave', hint: 'Courageous even when something feels big!' },
      { type: 'text', value: 'because the Lord my God is' },
      { type: 'blank', value: 'with', hint: 'Right beside you — starts with W!' },
      { type: 'text', value: 'me.' },
    ],
    distractors: ['sleepy', 'hiding', 'under'],
    encouragement: 'Way to go! You can be strong and brave because God is always with you.',
    stickerId: 'verse-scroll',
  },
  {
    id: 'daniel-lions',
    storyId: 'daniel-lions',
    reference: 'Daniel 6:22',
    fullText: 'My God sent His angel, and He shut the mouths of the lions.',
    themeLabel: 'God Protects Us',
    segments: [
      { type: 'text', value: 'My God sent His' },
      { type: 'blank', value: 'angel', hint: 'A special heavenly helper!' },
      { type: 'text', value: ', and He' },
      { type: 'blank', value: 'shut', hint: 'Means closed tight!' },
      { type: 'text', value: 'the mouths of the' },
      { type: 'blank', value: 'lions', hint: 'Big golden furry cats that roar!' },
      { type: 'text', value: '.' },
    ],
    distractors: ['ducks', 'butterflies', 'bakes'],
    encouragement: 'Super job! God sent His angel to keep Daniel safe all night long.',
    stickerId: 'verse-champion',
  },
  {
    id: 'jonah-big-fish',
    storyId: 'jonah-big-fish',
    reference: 'Jonah 2:2',
    fullText: 'When I felt lost, I called to the Lord, and He answered me.',
    themeLabel: 'Second Chances',
    segments: [
      { type: 'text', value: 'When I felt' },
      { type: 'blank', value: 'lost', hint: 'When you do not know which way to go!' },
      { type: 'text', value: ', I' },
      { type: 'blank', value: 'called', hint: 'Spoke out loud to God in prayer!' },
      { type: 'text', value: 'to the Lord, and He' },
      { type: 'blank', value: 'answered', hint: 'Responded right back to you!' },
      { type: 'text', value: 'me.' },
    ],
    distractors: ['danced', 'painted', 'snoozed'],
    encouragement: 'Wonderful! God hears us and answers us whenever we pray.',
    stickerId: 'verse-seed',
  },
  {
    id: 'good-samaritan',
    storyId: 'good-samaritan',
    reference: 'Luke 10:27',
    fullText: 'Love your neighbor as much as you love yourself.',
    themeLabel: 'Kindness to Everyone',
    segments: [
      { type: 'blank', value: 'Love', hint: 'The warm caring feeling in your heart!' },
      { type: 'text', value: 'your' },
      { type: 'blank', value: 'neighbor', hint: 'Anyone who lives near or needs a friend!' },
      { type: 'text', value: 'as much as you love' },
      { type: 'blank', value: 'yourself', hint: 'Your very own self!' },
      { type: 'text', value: '.' },
    ],
    distractors: ['scooter', 'sandwich', 'forget'],
    encouragement: 'Yay! Showing kindness makes every day brighter.',
    stickerId: 'verse-scroll',
  },
  {
    id: 'jesus-calms-storm',
    storyId: 'jesus-calms-storm',
    reference: 'Psalm 56:3',
    fullText: 'Whenever I am afraid, I will trust in You.',
    themeLabel: 'Peace & Trust',
    segments: [
      { type: 'text', value: 'Whenever I am' },
      { type: 'blank', value: 'afraid', hint: 'Another word for feeling scared!' },
      { type: 'text', value: ', I will' },
      { type: 'blank', value: 'trust', hint: 'To believe God will take care of you!' },
      { type: 'text', value: 'in' },
      { type: 'blank', value: 'You', hint: 'Talking right to God — starts with Y!' },
      { type: 'text', value: '.' },
    ],
    distractors: ['hungry', 'pancake', 'run'],
    encouragement: 'Great memory! Whenever we feel scared, we can trust Jesus.',
    stickerId: 'verse-rainbow-trophy',
  },
  {
    id: 'jesus-loves-children',
    storyId: 'jesus-loves-children',
    reference: 'Mark 10:14',
    fullText: 'Let the little children come to Me.',
    themeLabel: 'Jesus Loves Kids',
    segments: [
      { type: 'blank', value: 'Let', hint: 'A gentle word meaning "allow"!' },
      { type: 'text', value: 'the' },
      { type: 'blank', value: 'little', hint: 'Another word for small or young!' },
      { type: 'blank', value: 'children', hint: 'Kids just like you!' },
      { type: 'text', value: 'come to Me.' },
    ],
    distractors: ['giants', 'airplanes', 'hide'],
    encouragement: 'Hooray! Jesus always has time for little children like you.',
    stickerId: 'verse-champion',
  },
];

/** The verses in the chosen language (live binding, swapped when the language changes). */
export let MEMORY_VERSES: WeeklyMemoryVerse[] = EN_VERSES;

onLanguageContent((lang) => {
  const texts = lang === 'lg' ? VERSES_LG : lang === 'sw' ? VERSES_SW : null;
  MEMORY_VERSES = texts
    ? EN_VERSES.map((v) => {
        const x = texts[v.id];
        return x
          ? { ...v, reference: x.reference, fullText: x.fullText, themeLabel: x.themeLabel, segments: toSegments(x), distractors: x.distractors, encouragement: x.encouragement }
          : v;
      })
    : EN_VERSES;
});

export function getWeeklyVerseInfo(): {
  verse: WeeklyMemoryVerse;
  weekNumber: number;
  weekKey: string;
} {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const weekNumber = Math.max(1, Math.ceil((diffDays + start.getDay() + 1) / 7));
  const verse = MEMORY_VERSES[(weekNumber - 1) % MEMORY_VERSES.length];
  return {
    verse,
    weekNumber,
    weekKey: `${now.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`,
  };
}
