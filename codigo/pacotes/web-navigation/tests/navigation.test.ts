import { describe, expect, it } from 'vitest';
import {
  MODULE_IDS,
  MODULE_MOUNTS,
  arrangeNavItems,
  normalizeBasePath,
  ownerOf,
  parseDeepLink,
  routes,
  stripBasePath,
  toRouteTemplate,
  withBasePath,
  type NavItem,
} from '../src/index.ts';

describe('contratos de rota', () => {
  it('encodes parameters and keeps the invite deep link at /invite/:token', () => {
    expect(routes.family.acceptInvite('a b/c')).toBe('/invite/a%20b%2Fc');
    expect(routes.family.member('m-1')).toBe('/family/members/m-1');
    expect(routes.auth.signIn('/invite/x')).toBe('/auth/sign-in?returnTo=%2Finvite%2Fx');
  });

  it('every module has at least one mount and no mount is shared; the onboarding has no address (ADR-0091)', () => {
    const all = MODULE_IDS.flatMap((id) => MODULE_MOUNTS[id]);
    expect(new Set(all).size).toBe(all.length);
    expect(MODULE_IDS.filter((id) => MODULE_MOUNTS[id].length === 0)).toEqual(['onboarding']);
    expect(ownerOf('/invite/abc')).toBe('family');
    expect(ownerOf('/recipes/1?x=1')).toBe('recipes');
    expect(ownerOf('/desconhecido')).toBeNull();
  });

  it('normalizes URLs for telemetry without tokens or ids', () => {
    expect(toRouteTemplate('/invite/segredo123?x=1')).toBe('/invite/:token');
    expect(toRouteTemplate('/family/members/01JF8X')).toBe('/family/members/:memberId');
    expect(toRouteTemplate('/family')).toBe('/family');
    expect(toRouteTemplate('/menu/2026-12-07/lunch')).toBe('/menu/*');
  });
});

describe('base path', () => {
  it('aplica e remove a base /app/', () => {
    expect(normalizeBasePath('app')).toBe('/app/');
    expect(normalizeBasePath('/')).toBe('/');
    expect(withBasePath('/family')).toBe('/app/family');
    expect(withBasePath('/', '/')).toBe('/');
    expect(stripBasePath('/app/family/members/1')).toBe('/family/members/1');
    expect(stripBasePath('/app')).toBe('/');
    expect(stripBasePath('/admin/x')).toBeNull();
  });

  it('converts received links into app paths', () => {
    const origins = ['https://my-family-pal.com'];
    expect(parseDeepLink('https://my-family-pal.com/invite/tok', { origins })).toBe('/invite/tok');
    expect(parseDeepLink('https://my-family-pal.com/app/family?tab=1', { origins })).toBe('/family?tab=1');
    expect(parseDeepLink('https://evil.example/invite/tok', { origins })).toBeNull();
    expect(parseDeepLink('https://my-family-pal.com/pricing', { origins })).toBeNull();
    expect(parseDeepLink('nao-e-url')).toBeNull();
  });
});

describe('arrangeNavItems', () => {
  it('limits to 5 primary destinations, in order', () => {
    const items: NavItem[] = MODULE_IDS.filter((id) => MODULE_MOUNTS[id].length > 0).map((id, i) => ({
      id,
      moduleId: id,
      label: id,
      to: `/${id}`,
      icon: 'home',
      order: 100 - i,
      placement: 'primary',
    }));
    const { primary, secondary } = arrangeNavItems(items);
    expect(primary).toHaveLength(5);
    expect(primary[0]?.id).toBe(items.at(-1)?.id);
    expect(secondary).toHaveLength(items.length - 5);
  });
});
