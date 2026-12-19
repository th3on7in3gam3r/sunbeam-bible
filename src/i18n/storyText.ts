import type { BibleStory } from '../types/bible';

/**
 * One story in another language. Arrays keep the same order as the English story:
 * pages are [heading, text, wonderNote]; quiz items are [question, options, encouragement, hint]
 * with the options in the SAME order (the right answer stays in the same place).
 */
export interface StoryText {
  title: string;
  shortTitle: string;
  reference: string;
  summary: string;
  imageAlt: string;
  memoryVerse: string;
  memoryReference: string;
  bigIdea: string;
  pages: [heading: string, text: string, wonderNote: string][];
  quiz: [question: string, options: string[], encouragement: string, hint: string][];
  /** Family talk: three table questions, then the small action to try together. */
  talk: [string, string, string, string];
}

export type StoryTexts = Record<string, StoryText>;

export function localizeStory(story: BibleStory, text: StoryText | undefined): BibleStory {
  if (!text) return story;
  return {
    ...story,
    title: text.title,
    shortTitle: text.shortTitle,
    reference: text.reference,
    summary: text.summary,
    imageAlt: text.imageAlt,
    memoryVerse: text.memoryVerse,
    memoryReference: text.memoryReference,
    bigIdea: text.bigIdea,
    pages: story.pages.map((pg, i) => {
      const p = text.pages[i];
      return p ? { heading: p[0], text: p[1], wonderNote: p[2] } : pg;
    }),
    quiz: story.quiz.map((q, i) => {
      const x = text.quiz[i];
      if (!x || x[1].length !== q.options.length) return q;
      return { ...q, question: x[0], options: x[1], encouragement: x[2], hint: x[3] };
    }),
  };
}
