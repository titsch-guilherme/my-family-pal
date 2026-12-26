// @vitest-environment jsdom
// DIV-2144: the person of `?member=` is never replaced by the viewer without a word, in Objetivos, Medidas and the
// assessment, when the family could not be read, when the person has just joined and when the person has left.
import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEO } from '../src/adapters/outbound/fake-health-gateway.ts';
import type { HealthGateway } from '../src/domain/health-gateway.ts';
import { click } from './steps.ts';
import { dialog, renderGoals } from './harness.tsx';

const GUILHERME = 'm-guilherme';
const GONE = 'm-saiu';
/** Screens of one person, with no choice of whose data they show. */
const ONE_PERSON = ['/goals/new', '/measurements/assessment', '/measurements/body_weight', '/measurements/assessment/a-1'];
const CHOICE = ['/goals', '/measurements'];

/** The gateway with spies on the reads and commands that carry a member. */
function watched(edit: (real: HealthGateway) => Partial<HealthGateway> = () => ({})) {
  const members = vi.fn<(memberId: string) => void>();
  return {
    members,
    gateway: (real: HealthGateway): Partial<HealthGateway> => ({
      listGoals: (m, ...rest) => (members(m), real.listGoals(m, ...rest)),
      getProgressHistory: (q, ...rest) => (members(q.memberId), real.getProgressHistory(q, ...rest)),
      listBodyAssessments: (m, ...rest) => (members(m), real.listBodyAssessments(m, ...rest)),
      getHealthProfile: (m, ...rest) => (members(m), real.getHealthProfile(m, ...rest)),
      ...edit(real),
    }),
  };
}
const loadError = () => screen.findByText('Não foi possível carregar', { exact: false });
const chosen = () => screen.queryAllByRole('link', { name: /Você|Theo|Marina/ }).find((x) => x.getAttribute('aria-pressed') === 'true')?.textContent;

describe('DIV-2144 Pessoa pedida no endereço da Saúde', () => {
  afterEach(cleanup);

  it.each([...ONE_PERSON, ...CHOICE])('%s: com a família que não carrega, mostra o erro e nada de quem usa o app', async (path) => {
    const w = watched(() => ({ getHousehold: async () => Promise.reject(new Error('429')) }));
    await renderGoals(`${path}?member=${THEO}`, { gateway: w.gateway });
    expect(await loadError()).toBeTruthy();
    expect(w.members).not.toHaveBeenCalled();
  });

  it.each(ONE_PERSON)('%s: quem saiu da família dá erro, em vez da tela de quem usa o app', async (path) => {
    const w = watched();
    await renderGoals(`${path}?member=${GONE}`, { gateway: w.gateway });
    expect(await loadError()).toBeTruthy();
    expect(w.members).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /Continuar|Salvar|Criar objetivo/ })).toBeNull();
  });

  it.each(CHOICE)('%s: quem saiu da família dá lugar a "Você", à vista no seletor', async (path) => {
    await renderGoals(`${path}?member=${GONE}`);
    await waitFor(() => expect(chosen()).toContain('Você'));
  });

  it.each([...ONE_PERSON.slice(0, 3), ...CHOICE])('%s: quem acabou de entrar aparece depois de a família ser lida de novo', async (path) => {
    let joined = false;
    const reads = vi.fn();
    const w = watched((real) => ({
      getHousehold: async (call) => {
        reads();
        const h = await real.getHousehold(call);
        return joined ? h : { ...h, members: h.members.filter((m) => m.memberId !== THEO) };
      },
    }));
    // The list of an earlier screen, still recent: it does not have Theo.
    const h = await renderGoals('/goals', { gateway: w.gateway });
    await waitFor(() => expect(chosen()).toContain('Você'));
    const old = h.queryClient.getQueryData(['health-goals', 'household'])!;
    cleanup();
    w.members.mockClear();
    reads.mockClear();
    joined = true;
    await renderGoals(`${path}?member=${THEO}`, { gateway: w.gateway, cached: { household: old } });
    // The assessment of a dependent reads nothing of his: the name on the screen says whose it is.
    if (path === '/measurements/assessment') expect(await screen.findByText(/Theo/)).toBeTruthy();
    else await waitFor(() => expect(w.members).toHaveBeenCalledWith(THEO));
    expect(reads).toHaveBeenCalledTimes(1);
    expect(w.members).not.toHaveBeenCalledWith(GUILHERME);
  });

  it('a leitura que falha com a lista antiga é um erro, e "Tentar de novo" abre a pessoa pedida', async () => {
    let failing = true;
    const w = watched((real) => ({ getHousehold: async (call) => (failing ? Promise.reject(new Error('429')) : real.getHousehold(call)) }));
    const old = { familyId: 'f-1', viewerMemberId: GUILHERME, viewerKind: 'adult', members: [{ memberId: GUILHERME, displayName: 'Guilherme', kind: 'adult', hasLinkedAccount: true, isGuardianOf: false }] };
    await renderGoals(`/goals/new?member=${THEO}`, { gateway: w.gateway, cached: { household: old } });
    expect(await loadError()).toBeTruthy();
    failing = false;
    await click('Tentar de novo');
    await waitFor(() => expect(w.members).toHaveBeenCalledWith(THEO));
    expect(w.members).not.toHaveBeenCalledWith(GUILHERME);
  });

  it.each([
    ['/measurements', 'Registrar medida'],
    ['/goals', /^Novo objetivo para/],
  ])('%s: quem sai da família com a folha aberta fecha a folha, que gravaria em quem usa o app', async (path, open) => {
    let gone = false;
    const w = watched((real) => ({
      getHousehold: async (call) => {
        const h = await real.getHousehold(call);
        return gone ? { ...h, members: h.members.filter((m) => m.memberId !== THEO) } : h;
      },
    }));
    const h = await renderGoals(`${path}?member=${THEO}`, { gateway: w.gateway });
    await click(open);
    expect(await dialog()).toBeTruthy();
    gone = true;
    await act(() => h.queryClient.invalidateQueries({ queryKey: ['health-goals', 'household'] }));
    await waitFor(() => expect(chosen()).toContain('Você'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
