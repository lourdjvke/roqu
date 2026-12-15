import avatarClara from '../assets/images/avatar_clara_1797292960513.jpg';
import avatarMatt from '../assets/images/avatar_matt_1797292961579.jpg';
import avatarRodri from '../assets/images/avatar_rodri_1797292961302.jpg';
import avatarMatta from '../assets/images/avatar_matta_1797292963348.jpg';
import coverEmerald from '../assets/images/cover_spark_1_1797292961945.jpg';
import coverSunlit from '../assets/images/cover_spark_2_1797292963767.jpg';

export interface ProfileQuote {
  id: string;
  prompt: string;
  quote: string;
  accent: string;
}

export interface LookingForBadge {
  label: string;
  lightBg: string;
  lightColor: string;
  darkBg: string;
  darkColor: string;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  verified: boolean;
  avatar: string;
  backdropColor: string;
  bio: string;
  stats: {
    shelfmates: string;
    myShelf: string;
    discussions: string;
    listeningTime: string;
  };
  commonCount: number;
  mutualAvatars: string[];
  quotes: ProfileQuote[];
  lookingFor: LookingForBadge[];
  tags: string[];
  isCurrentUser?: boolean;
}

export interface AudioStory {
  id: string;
  title: string;
  creator: string;
  chapterLabel: string;
  timeRange: string;
  listeningCount: string;
  listenersShort: string;
  rating: string;
  chaptersCount: string;
  durationTotal: string;
  coverUrl: string;
  glowColor: string;
  headerTintLight: string;
  headerTintDark: string;
  durationLabel: string;
}

export interface DiscussionReply {
  id: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  isMuted?: boolean;
}

export interface PinnedDiscussionItem {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  verified: boolean;
  timeAgo: string;
  text: string;
  likesLabel: string;
  commentsCount: number;
  sharesCount: number;
}

export interface DiscussionComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  verified: boolean;
  timeAgo: string;
  text: string;
  replies: DiscussionReply[];
}

export interface FeedPost {
  id: string;
  authorId: string;
  timeAgo: string;
  reactionSummary: string;
  content: string;
  category: 'discussions' | 'trending' | 'following';
  story: AudioStory;
  likesLabel: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  activeListenersNow: number;
  pinnedDiscussions: PinnedDiscussionItem[];
  comments: DiscussionComment[];
}

export const AVATARS = {
  clara: avatarClara,
  matt: avatarMatt,
  rodri: avatarRodri,
  matta: avatarMatta,
} as const;

export const COVERS = {
  emerald: coverEmerald,
  sunlit: coverSunlit,
} as const;

const SHARED_LOOKING_FOR: LookingForBadge[] = [
  {
    label: 'Deep chats',
    lightBg: '#FFE3F0',
    lightColor: '#D1337A',
    darkBg: 'rgba(244, 91, 154, 0.18)',
    darkColor: '#FF85BA',
  },
  {
    label: 'Slow dates',
    lightBg: '#FFE9D2',
    lightColor: '#C55F0A',
    darkBg: 'rgba(240, 128, 48, 0.18)',
    darkColor: '#FFA666',
  },
  {
    label: 'Late-night audio',
    lightBg: '#D6F5EE',
    lightColor: '#0E9078',
    darkBg: 'rgba(46, 196, 182, 0.18)',
    darkColor: '#5EE6D9',
  },
  {
    label: 'Open vibes',
    lightBg: '#DBEEFE',
    lightColor: '#1272C4',
    darkBg: 'rgba(56, 163, 241, 0.18)',
    darkColor: '#6BC2FF',
  },
];

export const PROFILES: Record<string, UserProfile> = {
  rodrimarcel01: {
    id: 'rodrimarcel01',
    name: 'Rodri Marcelo',
    handle: '@Rodrimarcel01',
    verified: true,
    avatar: AVATARS.rodri,
    backdropColor: '#6E94C4',
    bio: 'Always chasing stories 📚 that stay with me long after the last chapter. 🤯',
    stats: {
      shelfmates: '3.8k',
      myShelf: '2k',
      discussions: '4.8k',
      listeningTime: '803h',
    },
    commonCount: 327,
    mutualAvatars: [AVATARS.clara, AVATARS.matt, AVATARS.matta],
    quotes: [
      {
        id: 'q1',
        prompt: 'Honestly…',
        quote: 'I am calm, but put on a late-night chapter and I will send a 4-minute voice note dissecting every pause.',
        accent: '#7476F2',
      },
      {
        id: 'q2',
        prompt: 'My green flag',
        quote: 'Starting completely unhurried — zero small talk, just one real thought worth staying up for.',
        accent: '#F5E400',
      },
      {
        id: 'q3',
        prompt: 'Lowkey',
        quote: 'Quiet in crowded rooms, dangerously honest when someone asks a question nobody else thought to ask.',
        accent: '#2EC4B6',
      },
    ],
    lookingFor: SHARED_LOOKING_FOR,
    tags: ['🎧 Night owl', '🍜 Late-night ramen', '📚 Chapter notes', '🌶️ Honest takes'],
  },
  mattpickford: {
    id: 'mattpickford',
    name: 'Matt Pickford',
    handle: '@Mattpickford',
    verified: true,
    avatar: AVATARS.matt,
    backdropColor: '#C87E3E',
    bio: 'Slow mornings, late-night voice prompts ☕ and honest conversations that linger.',
    stats: {
      shelfmates: '2.4k',
      myShelf: '940',
      discussions: '1.9k',
      listeningTime: '512h',
    },
    commonCount: 184,
    mutualAvatars: [AVATARS.rodri, AVATARS.clara, AVATARS.matta],
    quotes: [
      {
        id: 'q1',
        prompt: 'I am calm, but…',
        quote: 'Give me good espresso and an unguarded story and I completely lose track of time.',
        accent: '#F08030',
      },
      {
        id: 'q2',
        prompt: 'Best chemistry',
        quote: 'Laughing over something tiny before realizing an hour just vanished.',
        accent: '#7476F2',
      },
    ],
    lookingFor: SHARED_LOOKING_FOR,
    tags: ['☕ Espresso walks', '🎙️ Voice memos', '🌇 Golden hour', '💿 Vinyl'],
  },
  clararoy: {
    id: 'clararoy',
    name: 'Clara Roy',
    handle: '@Clararoy',
    verified: false,
    avatar: AVATARS.clara,
    backdropColor: '#8B4A2B',
    bio: 'Collecting chapters on growing, letting go, and finding quiet chemistry ✨',
    stats: {
      shelfmates: '1.7k',
      myShelf: '615',
      discussions: '2.3k',
      listeningTime: '419h',
    },
    commonCount: 92,
    mutualAvatars: [AVATARS.matta, AVATARS.rodri, AVATARS.matt],
    quotes: [
      {
        id: 'q1',
        prompt: 'I am calm, but…',
        quote: 'When a sentence feels true, I underline it three times and remember who sent it.',
        accent: '#F45B9A',
      },
      {
        id: 'q2',
        prompt: 'On my terms',
        quote: 'Warmth first, labels later — the best connections sneak up on you.',
        accent: '#38A3F1',
      },
    ],
    lookingFor: SHARED_LOOKING_FOR,
    tags: ['✨ Quiet chemistry', '🌧️ Rainy drives', '📖 Marginalia', '🍵 Matcha'],
  },
  spixxjuanrrh0: {
    id: 'spixxjuanrrh0',
    name: 'Matta Juan',
    handle: '@Spixxjuanrrh0',
    verified: true,
    avatar: AVATARS.matta,
    backdropColor: '#5B7DB1',
    bio: 'Always chasing stories 📚 that stay with me long after the last chapter. 🤯',
    stats: {
      shelfmates: '3.8k',
      myShelf: '2k',
      discussions: '4.8k',
      listeningTime: '803h',
    },
    commonCount: 327,
    mutualAvatars: [AVATARS.rodri, AVATARS.clara, AVATARS.matt],
    quotes: [
      {
        id: 'q1',
        prompt: 'I am calm, but…',
        quote: 'Once the right conversation starts after midnight, good luck getting me to log off.',
        accent: '#F5E400',
      },
      {
        id: 'q2',
        prompt: 'Anonymous or open',
        quote: 'Voice says everything a polished photo hides — start with how you think.',
        accent: '#7476F2',
      },
      {
        id: 'q3',
        prompt: 'Currently',
        quote: 'Protecting quiet space for the rare people who feel effortless to talk to.',
        accent: '#2EC4B6',
      },
    ],
    lookingFor: SHARED_LOOKING_FOR,
    tags: ['🎧 Midnight chapters', '🌙 Calm energy', '💬 Deep banter', '✨ Real vibes'],
    isCurrentUser: true,
  },
};

export const CURRENT_USER = PROFILES.spixxjuanrrh0;

export const AUDIO_STORIES: Record<string, AudioStory> = {
  echoes: {
    id: 'echoes',
    title: 'Echoes of the Forest',
    creator: 'Mel Robbins',
    chapterLabel: 'Chapter 3',
    timeRange: '12:45 ~ 14:02',
    listeningCount: '2.4k shelfmates are listening now',
    listenersShort: '2.4k Listeners',
    rating: '4.8',
    chaptersCount: '13 Chapters',
    durationTotal: '10 hr :30',
    coverUrl: COVERS.emerald,
    glowColor: '#34D399',
    headerTintLight: '#9EDEC4',
    headerTintDark: '#1A4B3A',
    durationLabel: '14:02',
  },
  sunlit: {
    id: 'sunlit',
    title: 'Sunlit Whispers',
    creator: 'Christina Lauren',
    chapterLabel: 'Chapter 3',
    timeRange: '12:45 ~ 14:02',
    listeningCount: '2.4k shelfmates are listening now',
    listenersShort: '2.4k Listeners',
    rating: '4.8',
    chaptersCount: '13 Chapters',
    durationTotal: '10 hr :30',
    coverUrl: COVERS.sunlit,
    glowColor: '#F5E42C',
    headerTintLight: '#F3DF28',
    headerTintDark: '#87780C',
    durationLabel: '14:02',
  },
};

const DEFAULT_PINNED: PinnedDiscussionItem[] = [
  {
    id: 'pin-1',
    authorId: 'clararoy',
    authorName: 'Mara Alonso',
    authorAvatar: AVATARS.clara,
    verified: true,
    timeAgo: '2hr ago',
    text: 'The first chapter changed how i think about dreams and universe',
    likesLabel: '4k',
    commentsCount: 206,
    sharesCount: 55,
  },
  {
    id: 'pin-2',
    authorId: 'mattpickford',
    authorName: 'Alvarez Gattuso',
    authorAvatar: AVATARS.matt,
    verified: false,
    timeAgo: '2hr ago',
    text: 'When you want something, the universe conspires in helping you to achieve it',
    likesLabel: '8k',
    commentsCount: 606,
    sharesCount: 128,
  },
];

const DEFAULT_COMMENTS: DiscussionComment[] = [
  {
    id: 'comment-1',
    authorId: 'rodrimarcel01',
    authorName: 'Rodri Marcelo',
    authorAvatar: AVATARS.rodri,
    verified: true,
    timeAgo: '~2hr ago',
    text: 'This story is pure sunshine! Their late-night chemistry is everything. I smiled out loud so many times.',
    replies: [
      {
        id: 'reply-1',
        authorName: 'Clara Roy',
        authorAvatar: AVATARS.clara,
        text: "I didn't expect to love this voice note so much. The openness is so well paced.",
      },
      {
        id: 'reply-2',
        authorName: 'Matta Juan',
        authorAvatar: AVATARS.matta,
        text: 'Anyone else think the quiet pauses stole the whole scene?',
        isMuted: true,
      },
      {
        id: 'reply-3',
        authorName: 'Matt Pickford',
        authorAvatar: AVATARS.matt,
        text: 'That honesty at minute 12 really stayed with me too.',
        isMuted: true,
      },
    ],
  },
];

export const INITIAL_FEED_POSTS: FeedPost[] = [
  {
    id: 'post-1',
    authorId: 'mattpickford',
    timeAgo: '1h',
    reactionSummary: '1k shelfmate reacted',
    content:
      'The idea of distraction as income is so real. Protecting your focus is protecting your future.',
    category: 'discussions',
    story: AUDIO_STORIES.echoes,
    likesLabel: '4k',
    likesCount: 4000,
    commentsCount: 206,
    sharesCount: 55,
    activeListenersNow: 327,
    pinnedDiscussions: DEFAULT_PINNED,
    comments: DEFAULT_COMMENTS,
  },
  {
    id: 'post-2',
    authorId: 'clararoy',
    timeAgo: '3h',
    reactionSummary: '16 shelfmate reacted',
    content:
      'This chapter hit differently. Sometimes we outgrow people, places and even versions of ourselves.',
    category: 'discussions',
    story: AUDIO_STORIES.sunlit,
    likesLabel: '1.8k',
    likesCount: 1840,
    commentsCount: 94,
    sharesCount: 31,
    activeListenersNow: 327,
    pinnedDiscussions: DEFAULT_PINNED,
    comments: DEFAULT_COMMENTS,
  },
  {
    id: 'post-3',
    authorId: 'rodrimarcel01',
    timeAgo: '5h',
    reactionSummary: '420 shelfmate reacted',
    content:
      'Started completely anonymous last week just sharing late-night voice notes. Funny how fast words show who someone really is.',
    category: 'trending',
    story: AUDIO_STORIES.sunlit,
    likesLabel: '2.9k',
    likesCount: 2910,
    commentsCount: 148,
    sharesCount: 64,
    activeListenersNow: 412,
    pinnedDiscussions: DEFAULT_PINNED,
    comments: DEFAULT_COMMENTS,
  },
  {
    id: 'post-4',
    authorId: 'spixxjuanrrh0',
    timeAgo: '35 min ago',
    reactionSummary: '500 shelfmates reacted',
    content:
      'The idea of distraction as intention is so real. Protecting quiet space makes real connection effortless.',
    category: 'following',
    story: AUDIO_STORIES.echoes,
    likesLabel: '1.2k',
    likesCount: 1200,
    commentsCount: 72,
    sharesCount: 19,
    activeListenersNow: 289,
    pinnedDiscussions: DEFAULT_PINNED,
    comments: DEFAULT_COMMENTS,
  },
];
