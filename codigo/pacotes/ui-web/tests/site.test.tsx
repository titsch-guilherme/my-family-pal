// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Accordion, Banner, Checkbox, ConsentBanner, Field, SiteFooter, SiteHeader, StoreBadge } from '../src/index.ts';

afterEach(cleanup);

const header = (signIn = true) => (
  <SiteHeader
    logo={{ light: '/logo.svg', dark: '/logo-dark.svg' }}
    homeLabel="My Family Pal, home"
    homeHref="/"
    navLabel="Main"
    links={[
      { label: 'Features', href: '/features/', current: true },
      { label: 'Privacy', href: '/privacy/' },
    ]}
    language={{ label: 'Português', href: '/pt-br/features/', lang: 'pt-BR', ariaLabel: 'Ver o site em português' }}
    {...(signIn ? { signIn: { label: 'Sign in', href: '/app/' } } : {})}
    skipLabel="Skip to content"
    openMenuLabel="Open menu"
    closeMenuLabel="Close menu"
  />
);

describe('SiteHeader', () => {
  it('has a skip link, marks the current page and links the other language with hreflang', () => {
    render(header());
    expect(screen.getByText('Skip to content').getAttribute('href')).toBe('#content');
    expect(screen.getByRole('link', { name: 'My Family Pal, home' }).getAttribute('href')).toBe('/');
    const nav = screen.getAllByRole('navigation', { name: 'Main' })[0] as HTMLElement;
    expect(within(nav).getByRole('link', { name: 'Features' }).getAttribute('aria-current')).toBe('page');
    const language = screen.getAllByRole('link', { name: 'Ver o site em português' })[0] as HTMLElement;
    expect(language.getAttribute('hreflang')).toBe('pt-BR');
    expect(language.getAttribute('lang')).toBe('pt-BR');
    expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/app/');
  });

  it('toggles the compact menu panel with aria-expanded', () => {
    render(header());
    const menu = screen.getByRole('button', { name: 'Open menu' });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    act(() => menu.click());
    expect(screen.getByRole('button', { name: 'Close menu' }).getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById(menu.getAttribute('aria-controls') as string)?.hidden).toBe(false);
  });

  it('hides Sign in before launch', () => {
    render(header(false));
    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull();
  });
});

describe('SiteFooter', () => {
  it('reopens cookie preferences with a button and marks the current language', () => {
    const onCookiePreferences = vi.fn();
    render(
      <SiteFooter
        logoOnBrand="/logo-dark.svg"
        homeLabel="My Family Pal, home"
        homeHref="/"
        tagline="The family routine, all in one place."
        columns={[{ title: 'Product', links: [{ label: 'Features', href: '/features/' }] }]}
        legal={{ title: 'Legal', links: [{ label: 'Privacy Policy', href: '/privacy/' }] }}
        cookiePreferencesLabel="Cookie preferences"
        onCookiePreferences={onCookiePreferences}
        languageTitle="Language"
        languages={[
          { label: 'English', href: '/', lang: 'en-US', current: true },
          { label: 'Português (Brasil)', href: '/pt-br/', lang: 'pt-BR', current: false },
        ]}
        legalLine="© 2026 My Family Pal."
      />,
    );
    act(() => screen.getByRole('button', { name: 'Cookie preferences' }).click());
    expect(onCookiePreferences).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'English' }).getAttribute('aria-current')).toBe('true');
    expect(screen.getByRole('navigation', { name: 'Legal' })).toBeTruthy();
  });
});

describe('Accordion, StoreBadge, ConsentBanner', () => {
  it('renders native details with anchors and opens the requested item', () => {
    render(<Accordion items={[{ id: 'faq-price', summary: 'How much?', content: 'TBD' }, { id: 'faq-google', summary: 'Google?', content: 'Yes' }]} openIds={['faq-google']} />);
    expect((document.getElementById('faq-price') as HTMLDetailsElement).open).toBe(false);
    expect((document.getElementById('faq-google') as HTMLDetailsElement).open).toBe(true);
  });

  it('gives the store badge a full accessible name', () => {
    render(<StoreBadge store="google-play" href="https://play.google.com/" ariaLabel="Get My Family Pal on Google Play" small="Get it on" />);
    expect(screen.getByRole('link', { name: 'Get My Family Pal on Google Play' })).toBeTruthy();
  });

  it('[RF-LND-COOKIES-002] offers reject and accept with the same look and size, without trapping focus', () => {
    const calls: string[] = [];
    render(
      <ConsentBanner
        regionLabel="Cookie consent"
        title="Cookies"
        body="We use analytics only if you accept."
        acceptLabel="Accept"
        rejectLabel="Reject"
        preferencesLabel="Preferences"
        onAccept={() => calls.push('accept')}
        onReject={() => calls.push('reject')}
        onPreferences={() => calls.push('preferences')}
      />,
    );
    const region = screen.getByRole('region', { name: 'Cookie consent' });
    const reject = within(region).getByRole('button', { name: 'Reject' });
    const accept = within(region).getByRole('button', { name: 'Accept' });
    expect(reject.className).toBe(accept.className);
    expect(reject.className).toContain('mfp-button--secondary mfp-button--sm');
    act(() => reject.click());
    act(() => accept.click());
    expect(calls).toEqual(['reject', 'accept']);
  });
});

describe('Field, Checkbox, Banner', () => {
  it('links the label, help and error to the input', () => {
    const { rerender } = render(<Field label="Email" help="We never share it." type="email" />);
    const input = screen.getByLabelText('Email');
    expect(input.getAttribute('aria-describedby')).toContain('-help');
    rerender(<Field label="Email" help="We never share it." error="Enter a valid email." type="email" id="email" />);
    expect(screen.getByLabelText('Email').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('Enter a valid email.');
  });

  it('renders a labelled checkbox and a status banner', () => {
    render(
      <>
        <Checkbox label="Analytics" description="Google Analytics" />
        <Banner tone="success" title="Done">
          Saved
        </Banner>
      </>,
    );
    expect(screen.getByRole('checkbox', { name: /Analytics/ })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('Saved');
  });
});
