import { BibleStory } from '../types/bible';
import { StoryArtwork } from './StoryArtwork';

interface StorySceneArtProps {
  story: BibleStory;
  pageIndex: number;
  className?: string;
}

type SceneIllustration = { file: string; alt: string };

const SCENE_ILLUSTRATIONS: Record<string, Record<number, SceneIllustration>> = {
  creation: {
    1: { file: 'story-creation-blue-skies-splashing-seas.webp', alt: 'Fluffy white clouds in a bright blue sky, green coastal hills, and sparkling turquoise waves rolling onto a golden shore' },
    2: { file: 'story_creation_flowers_stars_critters.webp', alt: 'A golden sun and moonlit stars over a garden filled with trees, flowers, birds and animals' },
    3: { file: 'story_creation_gods_best_creation.webp', alt: 'People enjoying and caring for a beautiful garden full of animals, flowers and a gentle rainbow' },
  },
  'noahs-ark': {
    1: { file: 'story_noah_two_by_two.webp', alt: 'Noah welcomes pairs of animals walking up the wooden ramp of his ark' },
    2: { file: 'story_noah_raindrops_and_peace.webp', alt: 'Noah’s ark, lit warmly from inside, floats safely on the rainy sea' },
    3: { file: 'story_noah_colorful_sky_promise.webp', alt: 'A white dove carries an olive leaf near the ark beneath a bright rainbow' },
  },
  'david-goliath': {
    1: { file: 'story_david_a_giant_problem.webp', alt: 'Tall Goliath calls across a sunny valley while worried soldiers look on' },
    2: { file: 'story_david_five_smooth_stones.webp', alt: 'Young David kneels beside a sparkling brook to gather smooth stones' },
    3: { file: 'story_david_small_hero_big_god.webp', alt: 'Young David smiles gratefully among joyful people celebrating with him' },
  },
  'daniel-lions': {
    1: { file: 'story_daniel_a_tricky_rule.webp', alt: 'Daniel prays at an open window despite the king’s rule' },
    2: { file: 'story_daniel_cozy_cave_of_lions.webp', alt: 'Daniel rests safely in a cave beside peaceful sleeping lions and a gentle angel' },
    3: { file: 'story_daniel_good_morning_king.webp', alt: 'A relieved king welcomes Daniel safely out of the lions’ cave at sunrise' },
  },
  'jonah-big-fish': {
    1: { file: 'story_jonah_splish_splash_gulp.webp', alt: 'A large friendly fish swims toward Jonah in the choppy sea near a sailing ship' },
    2: { file: 'story_jonah_prayer_inside_fish.webp', alt: 'Jonah prays peacefully inside a softly illuminated fish tummy' },
    3: { file: 'story_jonah_second_chance.webp', alt: 'Jonah reaches the sunny shore with the friendly fish and a distant town behind him' },
  },
  'good-samaritan': {
    1: { file: 'story_samaritan_walked_right_past.webp', alt: 'Two busy travelers pass an older man sitting beside the road' },
    2: { file: 'story_samaritan_friend_stops_to_help.webp', alt: 'The Samaritan offers a drink and gently cares for the traveler beside his patient donkey' },
    3: { file: 'story_samaritan_sunshine_helper.webp', alt: 'The Samaritan brings warm soup to the recovering traveler in a welcoming inn' },
  },
  'jesus-calms-storm': {
    1: { file: 'storm2.webp', alt: 'Jesus sleeps in a boat as waves splash around the disciples' },
    2: { file: 'storm3.webp', alt: 'Jesus raises his hand to calm the wind' },
    3: { file: 'storm4.webp', alt: 'The disciples smile with Jesus on a peaceful lake' },
  },
  'jesus-loves-children': {
    1: { file: 'children2.webp', alt: 'A child reaches out to Jesus beneath the trees' },
    2: { file: 'children3.webp', alt: 'Jesus welcomes children with open arms' },
    3: { file: 'children4.webp', alt: 'Children gather in a hug with Jesus' },
  },
  'josephs-coat': {
    1: { file: 'joseph2.webp', alt: 'Joseph wears his colorful coat beside his brother' },
    2: { file: 'joseph3.webp', alt: 'Joseph shares grain in Egypt' },
    3: { file: 'joseph4.webp', alt: 'Joseph embraces his brothers' },
  },
  'baby-jesus': {
    1: { file: 'manger2.webp', alt: 'Mary and Joseph watch over baby Jesus in the hay' },
    2: { file: 'manger3.webp', alt: 'Angels sing above the hills and sheep' },
    3: { file: 'manger4.webp', alt: 'Travelers follow a shining star toward Bethlehem' },
  },
  'lost-sheep': {
    1: { file: 'lamb2.webp', alt: 'The shepherd reaches toward a lost lamb in a bush' },
    2: { file: 'lamb3.webp', alt: 'The shepherd searches flower-covered hills' },
    3: { file: 'lamb4.webp', alt: 'The shepherd carries the rescued lamb home' },
  },
  'loaves-and-fish': {
    1: { file: 'bread2.webp', alt: 'A boy offers bread and fish to Jesus' },
    2: { file: 'bread3.webp', alt: 'Jesus gives thanks for the food' },
    3: { file: 'bread4.webp', alt: 'Jesus and the boy celebrate baskets of leftover bread' },
  },

};

const images = import.meta.glob<string>('../assets/images/*.webp', {
  eager: true, query: '?url', import: 'default',
});

export function StorySceneArt({ story, pageIndex, className }: StorySceneArtProps) {
  const scene = SCENE_ILLUSTRATIONS[story.id]?.[pageIndex];
  const url = scene && images['../assets/images/' + scene.file];
  if (!url) return <StoryArtwork story={story} className={className} />;
  return <img className={className} data-scene={pageIndex + 1} src={url} alt={scene.alt} />;
}
