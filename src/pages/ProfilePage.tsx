import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CURRENT_USER, PROFILES } from '../data/communityData';
import { ROUTES } from '../routes/routes';
import { useTheme } from '../context/ThemeContext';
import { ProfileSheetModal } from '../components/ProfileSheetModal';

export const ProfilePage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const normalizedKey = (handle || CURRENT_USER.id).toLowerCase();
  const profile = PROFILES[normalizedKey] || CURRENT_USER;

  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0E0E10' : '#F3F4F7');
    }
  }, [isDark]);

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#F3F4F7] dark:bg-[#0E0E10]">
      <ProfileSheetModal
        profile={profile}
        isOpen
        initialExpanded
        isFollowing={isFollowing}
        onToggleFollow={() => setIsFollowing((prev) => !prev)}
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
