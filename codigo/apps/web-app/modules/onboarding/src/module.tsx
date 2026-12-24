// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react. The module has no
// address of its own: the shell draws `homeOverlay` over the Home (ADR-0091 item 6).

import type { FeatureModule } from '@mfp/web-navigation/react';
import { HomeOverlay } from './adapters/inbound/ui/HomeOverlay.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const onboardingModule: FeatureModule<'onboarding'> = {
  id: 'onboarding',
  get title() {
    return t.onboarding.dialogLabel;
  },
  routes: [],
  navItems: [],
  homeOverlay: HomeOverlay,
};

export default onboardingModule;
