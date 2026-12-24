// Runs in <head>, before the first paint, so the pre-rendered cookie notice is drawn in place for a first visit and
// never flashes for who already chose. It only looks for the cookie: the app decides after hydration whether the
// choice is still valid (`@mfp/web-consent`). External file because the CSP allows no inline script. Without
// JavaScript the notice stays hidden, and nothing is measured either.
if (!/(?:^|;\s*)mfp_consent=/.test(document.cookie)) document.documentElement.setAttribute('data-consent', 'none');
