import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LayoutGroup } from 'motion/react';
import { ROUTES } from './routes';
import { ThemeProvider } from '../context/ThemeContext';
import { OnboardingPage } from '../pages/OnboardingPage';
import { LiquidGlassDefs } from '../components/LiquidGlassDefs';

const TimelinePage = lazy(() =>
  import('../pages/TimelinePage').then((m) => ({ default: m.TimelinePage }))
);
const ProfilePage = lazy(() =>
  import('../pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const PostDiscussionPage = lazy(() =>
  import('../pages/PostDiscussionPage').then((m) => ({
    default: m.PostDiscussionPage,
  }))
);

const RouteFallback: React.FC = () => (
  <div className="w-full h-[100dvh] bg-[#fafafa] dark:bg-[#0a0b0e] transition-colors" />
);

export const AppRouter: React.FC = () => {
  return (
    <ThemeProvider>
      <LiquidGlassDefs />
      <LayoutGroup>
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path={ROUTES.ONBOARDING} element={<OnboardingPage />} />
              <Route
                path={ROUTES.ENTER}
                element={<Navigate to={ROUTES.TIMELINE} replace />}
              />
              <Route path={ROUTES.TIMELINE} element={<TimelinePage />} />
              <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
              <Route
                path={ROUTES.POST_DISCUSSION}
                element={<PostDiscussionPage />}
              />
              <Route
                path="*"
                element={<Navigate to={ROUTES.ONBOARDING} replace />}
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </LayoutGroup>
    </ThemeProvider>
  );
};
