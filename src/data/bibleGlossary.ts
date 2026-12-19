export interface GlossaryEntry {
  word: string;
  displayWord: string;
  pronunciation: string;
  meaning: string;
}

/**
 * Kid-friendly pronunciation & meaning dictionary for tricky Bible words
 * appearing across Sunbeam Bible stories.
 */
export const BIBLE_GLOSSARY: Record<string, GlossaryEntry> = {
  ark: {
    word: 'ark',
    displayWord: 'Ark',
    pronunciation: 'ARK',
    meaning: 'A huge wooden boat Noah built to keep his family and all the animals safe in the big rain.',
  },
  promise: {
    word: 'promise',
    displayWord: 'Promise',
    pronunciation: 'PRAH-mis',
    meaning: 'A special word you give that you will always keep — and God always keeps His promises!',
  },
  promises: {
    word: 'promises',
    displayWord: 'Promises',
    pronunciation: 'PRAH-mis-ez',
    meaning: 'Special words you give that you will always keep — God keeps every single one.',
  },
  rainbow: {
    word: 'rainbow',
    displayWord: 'Rainbow',
    pronunciation: 'RAYN-boh',
    meaning: 'A bright colorful arch in the sky after rain that reminds us of God’s promise of love.',
  },
  dove: {
    word: 'dove',
    displayWord: 'Dove',
    pronunciation: 'DUV',
    meaning: 'A gentle white bird that brought a fresh green leaf back to Noah’s boat.',
  },
  shepherd: {
    word: 'shepherd',
    displayWord: 'Shepherd',
    pronunciation: 'SHEP-erd',
    meaning: 'A kind helper who takes care of sheep, keeps them safe, and leads them to green grass.',
  },
  goliath: {
    word: 'goliath',
    displayWord: 'Goliath',
    pronunciation: 'go-LY-uth',
    meaning: 'A very tall, loud giant soldier who tried to scare God’s people — until brave David trusted God.',
  },
  courage: {
    word: 'courage',
    displayWord: 'Courage',
    pronunciation: 'KUR-ij',
    meaning: 'Being brave and trying to do what is right even when something feels big or scary.',
  },
  armor: {
    word: 'armor',
    displayWord: 'Armor',
    pronunciation: 'AR-mer',
    meaning: 'Heavy metal clothing that soldiers wore to stay protected during a battle.',
  },
  harp: {
    word: 'harp',
    displayWord: 'Harp',
    pronunciation: 'HARP',
    meaning: 'A pretty musical instrument with strings that David played while watching his sheep.',
  },
  honest: {
    word: 'honest',
    displayWord: 'Honest',
    pronunciation: 'AH-nist',
    meaning: 'Always telling the truth and doing what is fair and good.',
  },
  jealous: {
    word: 'jealous',
    displayWord: 'Jealous',
    pronunciation: 'JEL-us',
    meaning: 'Feeling grumpy because someone else has something good that you wish you had.',
  },
  angel: {
    word: 'angel',
    displayWord: 'Angel',
    pronunciation: 'AYN-jul',
    meaning: 'A special heavenly helper sent by God to protect, guide, or share good news.',
  },
  kingdom: {
    word: 'kingdom',
    displayWord: 'Kingdom',
    pronunciation: 'KING-dum',
    meaning: 'A land ruled by a king — and God’s kingdom is wherever God’s love is in charge!',
  },
  nineveh: {
    word: 'nineveh',
    displayWord: 'Nineveh',
    pronunciation: 'NIN-eh-vuh',
    meaning: 'A big ancient city where God sent Jonah to tell people about kindness and second chances.',
  },
  disobeyed: {
    word: 'disobeyed',
    displayWord: 'Disobeyed',
    pronunciation: 'dis-oh-BAYD',
    meaning: 'Not listening to a good rule or choosing to go the wrong way.',
  },
  opposite: {
    word: 'opposite',
    displayWord: 'Opposite',
    pronunciation: 'AH-puh-zit',
    meaning: 'Completely different, like going left when you were asked to go right.',
  },
  sailors: {
    word: 'sailors',
    displayWord: 'Sailors',
    pronunciation: 'SAY-lerz',
    meaning: 'People who steer and work on big boats across the ocean.',
  },
  neighbor: {
    word: 'neighbor',
    displayWord: 'Neighbor',
    pronunciation: 'NAY-ber',
    meaning: 'Not just someone next door — Jesus taught that anyone who needs kindness is our neighbor!',
  },
  neighbors: {
    word: 'neighbors',
    displayWord: 'Neighbors',
    pronunciation: 'NAY-berz',
    meaning: 'People who live near us and anyone around us who needs a friendly helping hand.',
  },
  traveler: {
    word: 'traveler',
    displayWord: 'Traveler',
    pronunciation: 'TRAV-uh-ler',
    meaning: 'A person walking or riding on a trip from one town to another.',
  },
  samaria: {
    word: 'samaria',
    displayWord: 'Samaria',
    pronunciation: 'suh-MAIR-ee-uh',
    meaning: 'A town far down the road where the kind helper came from in Jesus’ story.',
  },
  samaritan: {
    word: 'samaritan',
    displayWord: 'Samaritan',
    pronunciation: 'suh-MAIR-ih-tun',
    meaning: 'A person from Samaria who stopped to care for a stranger when others walked past.',
  },
  strangers: {
    word: 'strangers',
    displayWord: 'Strangers',
    meaning: 'People you have not met before.',
    pronunciation: 'STRAYN-jerz',
  },
  bandages: {
    word: 'bandages',
    displayWord: 'Bandages',
    pronunciation: 'BAN-dij-ez',
    meaning: 'Soft strips of cloth used to cover and help a hurt spot heal.',
  },
  donkey: {
    word: 'donkey',
    displayWord: 'Donkey',
    pronunciation: 'DAHNG-kee',
    meaning: 'A gentle four-legged animal with long ears that helps carry people and supplies.',
  },
  cushion: {
    word: 'cushion',
    displayWord: 'Cushion',
    pronunciation: 'KUSH-un',
    meaning: 'A soft, comfy pillow that Jesus rested His head on inside the fishing boat.',
  },
  lullaby: {
    word: 'lullaby',
    displayWord: 'Lullaby',
    pronunciation: 'LUL-uh-by',
    meaning: 'A soft, sleepy song or gentle sound that helps you drift off peacefully.',
  },
  peace: {
    word: 'peace',
    displayWord: 'Peace',
    pronunciation: 'PEES',
    meaning: 'Feeling calm, safe, and quiet inside — like a still lake after a storm.',
  },
  blessing: {
    word: 'blessing',
    displayWord: 'Blessing',
    pronunciation: 'BLES-ing',
    meaning: 'A special, loving prayer wishing someone God’s goodness, joy, and care.',
  },
  curiosity: {
    word: 'curiosity',
    displayWord: 'Curiosity',
    pronunciation: 'kyoor-ee-AH-sih-tee',
    meaning: 'Being excited to ask questions, wonder, and learn new things!',
  },
  imagination: {
    word: 'imagination',
    displayWord: 'Imagination',
    pronunciation: 'ih-maj-ih-NAY-shun',
    meaning: 'Picturing wonderful new ideas right inside your mind.',
  },
  creation: {
    word: 'creation',
    displayWord: 'Creation',
    pronunciation: 'kree-AY-shun',
    meaning: 'Everything God made — the sky, oceans, stars, animals, and you!',
  },
  prayer: {
    word: 'prayer',
    displayWord: 'Prayer',
    pronunciation: 'PRAIR',
    meaning: 'Talking and listening to God, just like chatting with your best friend.',
  },
  prayed: {
    word: 'prayed',
    displayWord: 'Prayed',
    pronunciation: 'PRAYD',
    meaning: 'Spoke to God to say thank you, ask for help, or share what is in your heart.',
  },
  afraid: {
    word: 'afraid',
    displayWord: 'Afraid',
    pronunciation: 'uh-FRAYD',
    meaning: 'Feeling scared or worried — remember God is always right beside you.',
  },
  faithful: {
    word: 'faithful',
    displayWord: 'Faithful',
    pronunciation: 'FAYTH-ful',
    meaning: 'Staying loyal, steady, and keeping your promises just like God does.',
  },
  completely: {
    word: 'completely',
    displayWord: 'Completely',
    pronunciation: 'kum-PLEET-lee',
    meaning: 'All the way, 100%, with nothing left out.',
  },
  bethlehem: {
    word: 'bethlehem',
    displayWord: 'Bethlehem',
    pronunciation: 'BETH-luh-hem',
    meaning: 'The quiet little town where baby Jesus was born under a shining golden star.',
  },
  manger: {
    word: 'manger',
    displayWord: 'Manger',
    pronunciation: 'MAYN-jer',
    meaning: 'A wooden feeding box filled with soft, clean hay that became baby Jesus’ cozy first bed.',
  },
  egypt: {
    word: 'egypt',
    displayWord: 'Egypt',
    pronunciation: 'EE-jipt',
    meaning: 'A sunny ancient country with big rivers and barns where Joseph helped feed thousands of families.',
  },
  wisdom: {
    word: 'wisdom',
    displayWord: 'Wisdom',
    pronunciation: 'WIZ-dum',
    meaning: 'Using good sense and God’s help to make kind, smart choices.',
  },
  forgave: {
    word: 'forgave',
    displayWord: 'Forgave',
    pronunciation: 'for-GAYV',
    meaning: 'Letting go of hurt feelings and choosing kindness and peace instead.',
  },
  forgiving: {
    word: 'forgiving',
    displayWord: 'Forgiving',
    pronunciation: 'for-GIV-ing',
    meaning: 'Choosing love and saying "I forgive you" even after someone made a mistake.',
  },
  flock: {
    word: 'flock',
    displayWord: 'Flock',
    pronunciation: 'FLAHK',
    meaning: 'A big cozy group of sheep that stay together with their kind shepherd.',
  },
  choir: {
    word: 'choir',
    displayWord: 'Choir',
    pronunciation: 'KWY-er',
    meaning: 'A joyful group of singers singing beautiful songs all together.',
  },
  grain: {
    word: 'grain',
    displayWord: 'Grain',
    pronunciation: 'GRAYN',
    meaning: 'Golden seeds like wheat used to bake yummy warm loaves of bread.',
  },
};

function normalizeWordToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z]+$/g, '');
}

export function lookupGlossaryWord(raw: string): GlossaryEntry | null {
  const key = normalizeWordToken(raw);
  if (!key) return null;
  return BIBLE_GLOSSARY[key] ?? null;
}

export function extractPageGlossaryWords(text: string): GlossaryEntry[] {
  const seen = new Set<string>();
  const found: GlossaryEntry[] = [];
  for (const token of text.split(/\s+/)) {
    const entry = lookupGlossaryWord(token);
    if (entry && !seen.has(entry.word)) {
      seen.add(entry.word);
      found.push(entry);
    }
  }
  return found;
}
