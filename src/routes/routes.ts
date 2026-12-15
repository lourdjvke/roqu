export const ROUTES = {
  ONBOARDING: '/',
  ENTER: '/enter',
  TIMELINE: '/timeline',
  PROFILE: '/profile/:handle',
  POST_DISCUSSION: '/post/:postId',
} as const;

export const getProfileRoute = (handle: string) =>
  `/profile/${handle.replace(/^@/, '')}`;

export const getPostDiscussionRoute = (postId: string) => `/post/${postId}`;
