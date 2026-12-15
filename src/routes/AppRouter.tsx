import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LayoutGroup } from 'motion/react';
import { ROUTES } from './routes';
import { ThemeProvider } from '../context/ThemeContext';
import { OnboardingPage } from '../pages/OnboardingPage';
import { EnterPage } from '../pages/EnterPage';
import { TimelinePage } from '../pages/TimelinePage';
import { ProfilePage } from '../pages/ProfilePage';
import { PostDiscussionPage } from '../pages/PostDiscussionPage';
import { LiquidGlassDefs } from '../components/LiquidGlassDefs';

export const AppRouter: React.FC = () => {
  return (
    <ThemeProvider>
      <LiquidGlassDefs />
      <LayoutGroup>
        <BrowserRouter>
          <Routes>
            <Route path={ROUTES.ONBOARDING} element={<OnboardingPage />} />
            <Route path={ROUTES.ENTER} element={<EnterPage />} />
            <Route path={ROUTES.TIMELINE} element={<TimelinePage />} />
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
            <Route
              path={ROUTES.POST_DISCUSSION}
              element={<PostDiscussionPage />}
            />
            <Route path="*" element={<Navigate to={ROUTES.ONBOARDING} replace />} />
          </Routes>
        </BrowserRouter>
      </LayoutGroup>
    </ThemeProvider>
  );
};
