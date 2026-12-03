'use client';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useGuidedTour } from '@/hooks/use-guided-tour';
import { SmoothScrollProvider } from './SmoothScrollProvider';
import { LandingNavbar } from './LandingNavbar';
import { OpeningSection } from './act-opening/OpeningSection';
import { ManifestoSection } from './act-manifesto/ManifestoSection';
import { ShelfSection } from './act-shelf/ShelfSection';
import { PhoneSection } from './act-phone/PhoneSection';
import { MembershipCloseSection } from './act-membership/MembershipCloseSection';
import { ReducedMotionStory } from './ReducedMotionStory';
import type { LandingUser, ShelfBook } from './types';

interface LexoraLandingProps {
  books: ShelfBook[];
  user: LandingUser | null;
  userRole: string;
}

export function LexoraLanding({ books, user, userRole }: LexoraLandingProps) {
  const reducedMotion = useReducedMotion();
  const { isTouring, startTour, stopTour } = useGuidedTour(18000);
  const isAuthenticated = Boolean(user);

  return (
    <SmoothScrollProvider enabled={!reducedMotion && !isTouring}>
      <div className="landing-root min-h-screen bg-lib-paper text-lib-ink relative">
        <LandingNavbar
          user={user}
          reducedMotion={reducedMotion}
          isTouring={isTouring}
          onStopTour={stopTour}
        />

        {reducedMotion ? (
          <ReducedMotionStory
            books={books}
            isAuthenticated={isAuthenticated}
            userRole={userRole}
          />
        ) : (
          <main>
            <OpeningSection
              books={books}
              isAuthenticated={isAuthenticated}
              isTouring={isTouring}
              onStartTour={startTour}
            />
            <ManifestoSection />
            <ShelfSection books={books} isAuthenticated={isAuthenticated} />
            <PhoneSection />
            <MembershipCloseSection
              isAuthenticated={isAuthenticated}
              userRole={userRole}
            />
          </main>
        )}
      </div>
    </SmoothScrollProvider>
  );
}
