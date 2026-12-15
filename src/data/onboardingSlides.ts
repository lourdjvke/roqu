export interface OnboardingSlide {
  id: string;
  gifUrl: string;
  canvasBg: string;
  cardBg: string;
  cardAccent: string;
  cardDeep: string;
  headerTheme: 'light' | 'dark';
  headlineLine1: string;
  headlineLine2: string;
  description: string;
  ctaLabel: string;
}

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'find-your-person',
    gifUrl: '/assets/onboarding/slide1.gif',
    canvasBg: '#E5E3DF',
    cardBg: '#183563',
    cardAccent: '#2A5598',
    cardDeep: '#102446',
    headerTheme: 'light',
    headlineLine1: 'Find Your Person,',
    headlineLine2: 'On Your Wavelength',
    description:
      'Step away from loud feeds and empty swipes. Meet someone who notices the same quiet details you do.',
    ctaLabel: 'Tap To Start Your Journey',
  },
  {
    id: 'anonymous-or-open',
    gifUrl: '/assets/onboarding/slide2.gif',
    canvasBg: '#080A36',
    cardBg: '#2E9484',
    cardAccent: '#43B8A6',
    cardDeep: '#1F6B5F',
    headerTheme: 'dark',
    headlineLine1: 'Come Anonymous,',
    headlineLine2: 'Or Completely Open',
    description:
      'Begin behind a soft veil with words first, or lead with your face when trust feels effortless. Your pace, always.',
    ctaLabel: 'Continue',
  },
  {
    id: 'real-chemistry',
    gifUrl: '/assets/onboarding/slide3.gif',
    canvasBg: '#4860A4',
    cardBg: '#6E134B',
    cardAccent: '#991E6A',
    cardDeep: '#4B0A32',
    headerTheme: 'dark',
    headlineLine1: 'Real Chemistry,',
    headlineLine2: 'Zero Performance',
    description:
      'Carry honest sparks into your everyday rhythm—late-night prompts, unhurried warmth, and presence that stays.',
    ctaLabel: "Let's Get Started",
  },
];
