import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CURRENT_USER, PROFILES } from '../data/communityData';
import { ROUTES } from '../routes/routes';
import { useTheme } from '../context/ThemeContext';
import { syncNativeBars } from '../utils/machBridge';
import { ProfileSheetModal } from '../components/ProfileSheetModal';
import {
  FireworkBurstEvent,
  FireworksSpotlightBurst,
} from '../components/FireworksSpotlightBurst';

export const ProfilePage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const normalizedKey = (handle || CURRENT_USER.id).toLowerCase();
  const profile = PROFILES[normalizedKey] || CURRENT_USER;

  const [isBumped, setIsBumped] = useState(false);
  const [isFireworked, setIsFireworked] = useState(false);
  const [isRequested, setIsRequested] = useState(false);
  const [fireworkBurst, setFireworkBurst] = useState<FireworkBurstEvent | null>(
    null
  );

  useEffect(() => {
    syncNativeBars(isDark, isDark ? '#111216' : '#F3F4F7');
  }, [isDark]);

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#f3f4f7] dark:bg-[#111216] text-[#14151a] dark:text-[#f5f6fa]">
      <FireworksSpotlightBurst burst={fireworkBurst} />
      <ProfileSheetModal
        profile={profile}
        isOpen
        initialExpanded
        isBumped={isBumped}
        isFireworked={isFireworked}
        isRequested={isRequested}
        onToggleBump={() => setIsBumped((prev) => !prev)}
        onSendFireworks={(p, origin) => {
          setIsFireworked(true);
          setFireworkBurst({
            id: Date.now(),
            x: origin.x,
            y: origin.y,
            targetName: p.name,
          });
        }}
        onSendRequest={() => setIsRequested(true)}
        onClose={() => {
          if (window.history.length > 1) {
            navigate(-1);
          } else {
            navigate(ROUTES.TIMELINE);
          }
        }}
      />
    </main>
  );
};
