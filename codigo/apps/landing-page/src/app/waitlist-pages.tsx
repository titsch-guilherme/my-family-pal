// Waitlist link pages: the waitlist module owns the flow, marketing gives the language, mode and "get the app".

import { GetAppCta, PAGE_PATHS, useSite } from '../modules/marketing/index.ts';
import { WaitlistLinkPage } from '../modules/waitlist/index.ts';

function LinkPage({ action }: { readonly action: 'confirm' | 'leave' }) {
  const site = useSite();
  return (
    <WaitlistLinkPage
      action={action}
      locale={site.locale}
      mode={site.mode}
      homeHref={site.localize(PAGE_PATHS.home)}
      featuresHref={site.localize(PAGE_PATHS.features)}
      policyHref={`${site.localize(PAGE_PATHS.privacy)}#waitlist`}
      getApp={<GetAppCta placement="final" />}
      onJoined={() => site.track('waitlist_join')}
    />
  );
}

export const WaitlistConfirmPage = () => <LinkPage action="confirm" />;
export const WaitlistLeavePage = () => <LinkPage action="leave" />;
