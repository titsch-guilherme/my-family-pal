// The tour with what is still to be seen in this browser. The pages are fixed when it opens: recording one as seen while
// the person advances must not take it out from under them.

import type { HomeOverlayProps } from '@mfp/web-navigation/react';
import { browserSeenStore, pendingPages, seenAfterLeaving, TOUR, type SeenStore } from '@mfp/web-onboarding';
import { useState } from 'react';
import { useDemoTour } from '../../../di/demo-tour.local.ts';
import { ModuleTour } from './ModuleTour.tsx';
import { pageView } from './page-view.ts';

/** `store` lets the tests inject one. */
export function HomeOverlay({ launched, onClose, store = browserSeenStore }: HomeOverlayProps & { readonly store?: SeenStore }) {
  const demo = useDemoTour();
  const [pages] = useState(() => pendingPages(TOUR, launched, store.read()));
  if (demo) return <ModuleTour pages={demo.pages} start={demo.start} still={demo.still} onLeave={() => {}} onClose={onClose} />;
  if (pages.length === 0) return null;
  return (
    <ModuleTour
      pages={pages.map(pageView)}
      onLeave={(from, to) => store.record(seenAfterLeaving(pages, pages.slice(from, to)))}
      onClose={onClose}
    />
  );
}
