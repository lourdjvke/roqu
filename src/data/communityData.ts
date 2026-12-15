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
  bg: string;
  color: string;
}

export interface RecentSparkItem {
  id: string;
  emoji: string;
  bg: string;
  title: string;
  subtitle: string;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  verified: boolean;
  avatar: string;
  photos: string[];
  phone?: string;
  backdropColor: string;
  tileGradient: [string, string];
  distanceKm: string;
  isOnline: boolean;
  isFresh?: boolean;
  isLooking?: boolean;
  bio: string;
  stats: {
    requests: string;
    bumps: string;
    fireworks: string;
    onlineTime: string;
  };
  commonCount: number;
  mutualAvatars: string[];
  quotes: ProfileQuote[];
  lookingFor: LookingForBadge[];
  tags: string[];
  recentSparks: RecentSparkItem[];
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

const SPARK_LOOKING_FOR: LookingForBadge[] = [
  { label: 'Chats', bg: '#ffe3f0', color: '#d1337a' },
  { label: 'Dates', bg: '#ffe9d2', color: '#c55f0a' },
  { label: 'Right now', bg: '#d6f5ee', color: '#0e9078' },
  { label: 'Friends', bg: '#dbeefe', color: '#1272c4' },
];

const DEFAULT_RECENT_SPARKS: RecentSparkItem[] = [
  {
    id: 'sp-1',
    emoji: '💌',
    bg: '#ffe3f0',
    title: 'Request from Kemi',
    subtitle: '2 min ago · “nice shoes 👀”',
  },
  {
    id: 'sp-2',
    emoji: '🫧',
    bg: '#ffe9d2',
    title: 'Bumped with Dayo',
    subtitle: '14 min ago · 0.3 km away',
  },
  {
    id: 'sp-3',
    emoji: '🎆',
    bg: '#d6f5ee',
    title: 'Fireworks from Tobi',
    subtitle: '1 hr ago',
  },
];

export const PROFILES: Record<string, UserProfile> = {
  rodrimarcel01: {
    id: 'rodrimarcel01',
    name: 'Rodri Marcelo',
    handle: '@rodrimarcel01',
    verified: true,
    avatar: AVATARS.rodri,
    photos: [AVATARS.rodri, COVERS.sunlit, AVATARS.matta, COVERS.emerald],
    phone: '+1 415 555 0142',
    backdropColor: '#7f9dcb',
    tileGradient: ['#ff7a59', '#ffb347'],
    distanceKm: '0.1 km',
    isOnline: true,
    isFresh: true,
    isLooking: true,
    bio: 'Always chasing sparks 🔥 that linger long after the last text. 🤯',
    stats: {
      requests: '3.8k',
      bumps: '2k',
      fireworks: '4.8k',
      onlineTime: '803h',
    },
    commonCount: 327,
    mutualAvatars: [AVATARS.clara, AVATARS.matt, AVATARS.matta],
    quotes: [
      {
        id: 'q1',
        prompt: 'I am calm, but…',
        quote: 'Put on a late-night playlist and I will talk about dreams until 3am.',
        accent: '#f5589e',
      },
      {
        id: 'q2',
        prompt: 'Honestly',
        quote: 'Quiet in crowded rooms, dangerously open once the banter starts.',
        accent: '#fb8a2e',
      },
      {
        id: 'q3',
        prompt: 'Green flag',
        quote: 'Someone who steals the last bite of ramen without asking twice.',
        accent: '#25c7a8',
      },
    ],
    lookingFor: SPARK_LOOKING_FOR,
    tags: ['🎧 Night owl', '🍜 Ramen runs', '🛹 Skater', '🌶️ Spicy takes'],
    recentSparks: DEFAULT_RECENT_SPARKS,
  },
  mattpickford: {
    id: 'mattpickford',
    name: 'Matt Pickford',
    handle: '@mattpickford',
    verified: true,
    avatar: AVATARS.matt,
    photos: [AVATARS.matt, COVERS.emerald, AVATARS.rodri, COVERS.sunlit],
    phone: '+1 415 555 0198',
    backdropColor: '#7f9dcb',
    tileGradient: ['#6c5ce7', '#a29bfe'],
    distanceKm: '0.3 km',
    isOnline: true,
    isFresh: false,
    isLooking: true,
    bio: 'Slow mornings, late-night voice notes ☕ and chemistry that feels effortless.',
    stats: {
      requests: '2.4k',
      bumps: '940',
      fireworks: '1.9k',
      onlineTime: '512h',
    },
    commonCount: 184,
    mutualAvatars: [AVATARS.rodri, AVATARS.clara, AVATARS.matta],
    quotes: [
      {
        id: 'q1',
        prompt: 'I am calm, but…',
        quote: 'Give me good espresso and zero small talk and I lose all track of time.',
        accent: '#6c5ce7',
      },
      {
        id: 'q2',
        prompt: 'Lowkey',
        quote: 'Notice the tiny details nobody else remembers the next morning.',
        accent: '#2fa8f5',
      },
    ],
    lookingFor: SPARK_LOOKING_FOR,
    tags: ['☕ Espresso walks', '🎸 Acoustic', '🌇 Golden hour', '💿 Vinyl'],
    recentSparks: DEFAULT_RECENT_SPARKS,
  },
  clararoy: {
    id: 'clararoy',
    name: 'Clara Roy',
    handle: '@clararoy',
    verified: false,
    avatar: AVATARS.clara,
    photos: [AVATARS.clara, COVERS.sunlit, COVERS.emerald, AVATARS.matt],
    phone: '+1 415 555 0175',
    backdropColor: '#7f9dcb',
    tileGradient: ['#00b894', '#55efc4'],
    distanceKm: '0.5 km',
    isOnline: true,
    isFresh: true,
    isLooking: false,
    bio: 'Looking for honest warmth ✨ late drives and someone worth deleting apps for.',
    stats: {
      requests: '1.7k',
      bumps: '615',
      fireworks: '2.3k',
      onlineTime: '419h',
    },
    commonCount: 92,
    mutualAvatars: [AVATARS.matta, AVATARS.rodri, AVATARS.matt],
    quotes: [
      {
        id: 'q1',
        prompt: 'I am calm, but…',
        quote: 'Make me laugh at the wrong moment and you basically have my full attention.',
        accent: '#25c7a8',
      },
      {
        id: 'q2',
        prompt: 'On my terms',
        quote: 'Come mysterious or come completely open—just keep it real.',
        accent: '#f5589e',
      },
    ],
    lookingFor: SPARK_LOOKING_FOR,
    tags: ['✨ Quiet chemistry', '🌧️ Rainy drives', '🍵 Matcha', '🦋 Spontaneous'],
    recentSparks: DEFAULT_RECENT_SPARKS,
  },
  spixxjuanrrh0: {
    id: 'spixxjuanrrh0',
    name: 'Jaxon Vale',
    handle: '@jaxonvale',
    verified: true,
    avatar: AVATARS.matta,
    photos: [AVATARS.matta, COVERS.emerald, COVERS.sunlit, AVATARS.clara],
    phone: '+1 415 555 0101',
    backdropColor: '#7f9dcb',
    tileGradient: ['#e84393', '#fd79a8'],
    distanceKm: '0.1 km',
    isOnline: true,
    isFresh: true,
    isLooking: true,
    bio: 'Always chasing sparks 🔥 that linger long after the last text. 🤯',
    stats: {
      requests: '3.8k',
      bumps: '2k',
      fireworks: '4.8k',
      onlineTime: '803h',
    },
    commonCount: 327,
    mutualAvatars: [AVATARS.rodri, AVATARS.clara, AVATARS.matt],
    quotes: [
      {
        id: 'q1',
        prompt: 'I am calm, but…',
        quote: 'Once the right midnight chat starts, good luck getting me to sleep.',
        accent: '#f6f600',
      },
      {
        id: 'q2',
        prompt: 'Real talk',
        quote: 'Eye contact and timing beat rehearsed pickup lines every single night.',
        accent: '#f5589e',
      },
      {
        id: 'q3',
        prompt: 'Currently',
        quote: 'Down for an impromptu ramen run or rooftop view right now.',
        accent: '#25c7a8',
      },
    ],
    lookingFor: SPARK_LOOKING_FOR,
    tags: ['🎧 Night owl', '🍜 Ramen runs', '🛹 Skater', '🌶️ Spicy takes'],
    recentSparks: DEFAULT_RECENT_SPARKS,
    isCurrentUser: true,
  },
};

export const CURRENT_USER = PROFILES.spixxjuanrrh0;

const NEARBY_SEED = [
  { name: 'Jaxon', avatar: AVATARS.matta, base: PROFILES.spixxjuanrrh0, pal: ['#ff7a59', '#ffb347'], km: '0.1 km', online: true, fresh: true, looking: true },
  { name: 'Kofi', avatar: AVATARS.rodri, base: PROFILES.rodrimarcel01, pal: ['#6c5ce7', '#a29bfe'], km: '0.3 km', online: false, fresh: true, looking: false },
  { name: 'Dayo', avatar: AVATARS.matt, base: PROFILES.mattpickford, pal: ['#00b894', '#55efc4'], km: '0.4 km', online: true, fresh: false, looking: true },
  { name: 'Tobi', avatar: AVATARS.clara, base: PROFILES.clararoy, pal: ['#e84393', '#fd79a8'], km: '0.7 km', online: true, fresh: true, looking: true },
  { name: 'Zane', avatar: AVATARS.rodri, base: PROFILES.rodrimarcel01, pal: ['#0984e3', '#74b9ff'], km: '1.0 km', online: false, fresh: false, looking: true },
  { name: 'Remy', avatar: AVATARS.matt, base: PROFILES.mattpickford, pal: ['#fdcb6e', '#e17055'], km: '1.3 km', online: true, fresh: true, looking: false },
  { name: 'Ade', avatar: AVATARS.matta, base: PROFILES.spixxjuanrrh0, pal: ['#ff7a59', '#ffb347'], km: '1.6 km', online: true, fresh: false, looking: true },
  { name: 'Kemi', avatar: AVATARS.clara, base: PROFILES.clararoy, pal: ['#6c5ce7', '#a29bfe'], km: '1.9 km', online: false, fresh: true, looking: false },
  { name: 'Leo', avatar: AVATARS.rodri, base: PROFILES.rodrimarcel01, pal: ['#00b894', '#55efc4'], km: '2.2 km', online: true, fresh: false, looking: true },
  { name: 'Niko', avatar: AVATARS.matt, base: PROFILES.mattpickford, pal: ['#e84393', '#fd79a8'], km: '2.5 km', online: true, fresh: true, looking: true },
  { name: 'Sade', avatar: AVATARS.clara, base: PROFILES.clararoy, pal: ['#0984e3', '#74b9ff'], km: '2.8 km', online: false, fresh: false, looking: false },
  { name: 'Imo', avatar: AVATARS.matta, base: PROFILES.spixxjuanrrh0, pal: ['#fdcb6e', '#e17055'], km: '3.1 km', online: true, fresh: true, looking: true },
  { name: 'Milo', avatar: AVATARS.matt, base: PROFILES.mattpickford, pal: ['#ff7a59', '#ffb347'], km: '3.4 km', online: true, fresh: false, looking: true },
  { name: 'Vera', avatar: AVATARS.clara, base: PROFILES.clararoy, pal: ['#6c5ce7', '#a29bfe'], km: '3.7 km', online: false, fresh: true, looking: false },
  { name: 'Soren', avatar: AVATARS.rodri, base: PROFILES.rodrimarcel01, pal: ['#00b894', '#55efc4'], km: '4.0 km', online: true, fresh: false, looking: true },
];

export const NEARBY_PROFILES: UserProfile[] = NEARBY_SEED.map((item, idx) => ({
  ...item.base,
  id: `nearby-${idx}-${item.name.toLowerCase()}`,
  name: item.name,
  handle: `@${item.name.toLowerCase()}`,
  avatar: item.avatar,
  photos: [
    item.avatar,
    idx % 2 === 0 ? COVERS.sunlit : COVERS.emerald,
    idx % 2 === 0 ? COVERS.emerald : COVERS.sunlit,
    item.base.photos[2] || item.avatar,
  ],
  tileGradient: item.pal as [string, string],
  distanceKm: item.km,
  isOnline: item.online,
  isFresh: item.fresh,
  isLooking: item.looking,
}));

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
        authorName: 'Jaxon Vale',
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
