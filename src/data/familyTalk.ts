import { getLang } from '../i18n';
import { STORIES_LG } from '../i18n/stories.lg';
import { STORIES_SW } from '../i18n/stories.sw';

interface StoryTalkPrompts {
  storyId: string;
  tableQuestions: string[];
  tinyAction: string;
}

/**
 * Warm, gentle dinner-table and bedtime conversation starters for parents and 7-year-olds.
 */
const FAMILY_TALK_PROMPTS: Record<string, StoryTalkPrompts> = {
  creation: {
    storyId: 'creation',
    tableQuestions: [
      'What is the funniest or coolest animal God made, and why do you like it?',
      'If you could invent a brand-new flower, what colors and smell would it have?',
      'What is one way our family can take good care of God’s world this week?',
    ],
    tinyAction: 'Spot three things outside today and say, "Thank You, God, for making that!"',
  },
  'noahs-ark': {
    storyId: 'noahs-ark',
    tableQuestions: [
      'Which pair of animals would have been the noisiest on Noah’s ark?',
      'What helps you keep listening when a job feels really big like Noah’s boat?',
      'When you see a rainbow, what promise does it remind us of?',
    ],
    tinyAction: 'Keep one small promise today with a cheerful smile.',
  },
  'david-goliath': {
    storyId: 'david-goliath',
    tableQuestions: [
      'When was a time you felt nervous or small, yet tried to be brave anyway?',
      'What song or happy memory helps calm your heart when something feels big?',
      'Who can you encourage to be brave this week?',
    ],
    tinyAction: 'Tell yourself: "God is with me, so I can be brave!"',
  },
  'daniel-lions': {
    storyId: 'daniel-lions',
    tableQuestions: [
      'Why do you think Daniel kept praying even when others told him to stop?',
      'If you could give one of the sleepy lions a cozy nickname, what would it be?',
      'What is one good habit our family wants to keep doing every day?',
    ],
    tinyAction: 'Say a short thank-you prayer before bedtime tonight.',
  },
  'jonah-big-fish': {
    storyId: 'jonah-big-fish',
    tableQuestions: [
      'Why is it so wonderful that God gives second chances when we mess up?',
      'What do you think Jonah thought about inside that big splashing fish?',
      'Who can we show patience or forgiveness to tomorrow?',
    ],
    tinyAction: 'Give someone a kind second chance with zero grumbling.',
  },
  'good-samaritan': {
    storyId: 'good-samaritan',
    tableQuestions: [
      'How can we notice when someone around us needs a kind friend?',
      'What made the Good Samaritan’s kindness extra special?',
      'What is one helpful thing you could do for a neighbor, sibling, or classmate?',
    ],
    tinyAction: 'Do one surprise helpful chore or kind note for someone in our home.',
  },
  'jesus-calms-storm': {
    storyId: 'jesus-calms-storm',
    tableQuestions: [
      'What sounds help you feel peaceful when a thunderstorm rolls outside?',
      'What can our family do when worries feel loud like big waves?',
      'How do you think the friends felt when the lake turned completely still?',
    ],
    tinyAction: 'Take three slow calm breaths and whisper, "Jesus gives me peace."',
  },
  'jesus-loves-children': {
    storyId: 'jesus-loves-children',
    tableQuestions: [
      'If you could sit beside Jesus in the meadow, what question would you ask Him?',
      'Why do you think Jesus loves kids’ curiosity and laughter so much?',
      'What makes you feel most loved and listened to in our family?',
    ],
    tinyAction: 'Give someone in your family an extra-big listening ear today.',
  },
  'josephs-coat': {
    storyId: 'josephs-coat',
    tableQuestions: [
      'What colors would you sew onto your very own coat of many colors?',
      'Why can forgiving someone feel hard at first — and wonderful after?',
      'How did Joseph stay kind and honest even when life felt unfair?',
    ],
    tinyAction: 'Say "I forgive you" or give a peace-making hug if feelings were hurt today.',
  },
  'baby-jesus': {
    storyId: 'baby-jesus',
    tableQuestions: [
      'What do you think it felt like in that quiet cozy stable under the golden star?',
      'Why did God send tiny baby Jesus to a simple manger instead of a palace?',
      'What gift of kindness can we share to celebrate God’s love this week?',
    ],
    tinyAction: 'Look up at the stars tonight and thank God for sending Jesus.',
  },
  'lost-sheep': {
    storyId: 'lost-sheep',
    tableQuestions: [
      'Have you ever lost a favorite toy and cheered when you finally found it?',
      'How does it feel to know God searches for and loves every single person?',
      'Who can we welcome into our play or table so nobody feels left out?',
    ],
    tinyAction: 'Invite someone who looks lonely to join a game or smile at them.',
  },
  'loaves-and-fish': {
    storyId: 'loaves-and-fish',
    tableQuestions: [
      'Would it have been easy or tricky for the boy to share his whole lunch?',
      'What is one small thing you have that could make someone else’s day brighter?',
      'What yummy food are you most thankful for tonight?',
    ],
    tinyAction: 'Share a snack, toy, or compliment cheerfully with someone tomorrow.',
  },
};

export function getFamilyTalkPrompts(storyId: string): StoryTalkPrompts | undefined {
  const base = FAMILY_TALK_PROMPTS[storyId];
  const lang = getLang();
  const text = lang === 'lg' ? STORIES_LG[storyId] : lang === 'sw' ? STORIES_SW[storyId] : undefined;
  if (!base || !text) return base;
  return { storyId, tableQuestions: text.talk.slice(0, 3), tinyAction: text.talk[3] };
}
