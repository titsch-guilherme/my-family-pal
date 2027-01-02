// @vitest-environment jsdom
// Mocked cases of the MCP for members on the web: Conectar outra IA (RF-IA-MCP-002, -003, -007), its way in from Conversas and
// what an AI app did in "Ações do assistente" (RF-IA-MCP-006).
import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AssistantAction, McpAccess } from '../src/domain/assistant-gateway.ts';
import { button, open, ScriptedGateway } from './harness.tsx';

type Granted = Extract<McpAccess, { readonly access: 'granted' }>;
const yesterday = () => {
  const at = new Date();
  at.setDate(at.getDate() - 1);
  at.setHours(12, 40, 0, 0);
  return at.toISOString();
};
const CLAUDE = { connectionId: 'm1', name: 'Claude', connectedAt: '2026-12-05T14:06:00Z' };
const granted = (more: Partial<Granted> = {}): Granted => ({
  access: 'granted',
  serverUrl: 'https://my-family-pal.com/mcp',
  notice: { currentVersion: 1, acceptedVersion: 1, acceptedAt: '2026-12-05T14:00:00Z' },
  clients: [],
  ...more,
});
const openAt = (path: string, mcp: McpAccess | Error) => {
  const gateway = new ScriptedGateway();
  gateway.mcp = mcp;
  return open(gateway, undefined, path);
};
const openMcp = (mcp: McpAccess | Error) => openAt('/assistant/mcp', mcp);
const click = (name: string) => act(async () => void fireEvent.click(button(name)));
const inDialog = (name: string) => act(async () => void fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name })));
/** The service changes on the command; the next read brings what it now says. */
const answering = (gateway: ScriptedGateway, next: McpAccess) => {
  gateway.mcpResult = () => {
    gateway.mcp = next;
    return Promise.resolve();
  };
};
const ENTRY = { name: 'Conectar outra IA' };

const setClipboard = (writeText: () => Promise<void>) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
afterEach(() => void Reflect.deleteProperty(navigator, 'clipboard'));

describe('RF-IA-MCP-001 Só o membro liberado usa o MCP', () => {
  it('[RF-IA-MCP-001] C03 O administrador da família não libera: a tela só diz com quem falar', async () => {
    const gateway = await openMcp({ access: 'not_granted' });
    expect(await screen.findByRole('heading', { name: 'Acesso não liberado' })).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(gateway.mcpCommands).toEqual([]);
  });
});

describe('RF-IA-MCP-002 Conectar um cliente de IA com a conta do app', () => {
  it('[RF-IA-MCP-002] C02 Endereço à mão no app: a entrada em Conversas, o endereço para copiar e os passos', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    setClipboard(writeText);
    await openAt('/assistant/conversations', granted());
    await act(async () => void fireEvent.click(await screen.findByRole('link', ENTRY)));
    expect((await screen.findByRole<HTMLInputElement>('textbox', { name: 'Endereço do servidor (MCP)' })).value).toBe('https://my-family-pal.com/mcp');
    expect(within(screen.getByRole('region', { name: 'Como conectar' })).getAllByRole('listitem')).toHaveLength(4);
    await click('Copiar endereço');
    expect(writeText).toHaveBeenCalledWith('https://my-family-pal.com/mcp');
    expect(await screen.findByText('Endereço copiado')).toBeTruthy();
  });
  it('[RF-IA-MCP-002] C02 Endereço à mão no app: sem a área de transferência, a pessoa copia à mão', async () => {
    setClipboard(() => Promise.reject(new Error('denied')));
    await openMcp(granted());
    await screen.findByRole('heading', { name: 'Como conectar' });
    await click('Copiar endereço');
    expect(await screen.findByText(/copie manualmente/)).toBeTruthy();
  });
  it('[RF-IA-MCP-002] C03 Quem não foi liberado não vê a opção, nem quando a leitura falha, e nenhum erro aparece', async () => {
    for (const mcp of [{ access: 'not_granted' } as const, new Error('404')]) {
      await openAt('/assistant/conversations', mcp);
      expect((await screen.findAllByRole('link', { name: 'Ações do assistente' })).length).toBeGreaterThan(0);
      expect(screen.queryByRole('link', ENTRY)).toBeNull();
      expect(screen.queryByRole('alert')).toBeNull();
    }
  });
});

describe('RF-IA-MCP-003 Aviso e aceite antes de conectar', () => {
  const unread = granted({ notice: { currentVersion: 1 } });

  it('[RF-IA-MCP-003] C01 Aviso: que dados saem e sob qual contrato, sem o endereço antes do aceite', async () => {
    await openMcp(unread);
    const notice = await screen.findByRole('region', { name: 'Antes de conectar' });
    expect(notice.textContent).toContain('inclusive os de saúde e os dos dependentes');
    expect(notice.textContent).toContain('segue o seu contrato com esse app, e não o nosso');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByText('O aviso mudou')).toBeNull();
  });
  it('[RF-IA-MCP-003] C03 Aceite registrado: a versão que estava na tela, e a data do aceite', async () => {
    const gateway = await openMcp(unread);
    await screen.findByRole('region', { name: 'Antes de conectar' });
    answering(gateway, granted());
    await click('Entendi e quero conectar');
    expect(gateway.mcpCommands).toEqual([['accept', 1]]);
    expect(await screen.findByText('Você aceitou o aviso em 05/12/2026')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Entendi e quero conectar' })).toBeNull();
  });
  it('[RF-IA-MCP-003] C03 Aceite registrado: o que o serviço recusou não aparece como aceito', async () => {
    const gateway = await openMcp(unread);
    await screen.findByRole('region', { name: 'Antes de conectar' });
    gateway.mcpResult = () => Promise.reject(new Error('refused'));
    await click('Entendi e quero conectar');
    expect(await screen.findByText('Não consegui concluir. Nada foi alterado.')).toBeTruthy();
    expect(button('Entendi e quero conectar')).toBeTruthy();
  });
  it('[RF-IA-MCP-003] C04 Voltar atrás: confirma, desconecta tudo e volta ao aviso', async () => {
    const gateway = await openMcp(granted({ clients: [CLAUDE] }));
    await screen.findByText('Claude');
    await click('Retirar o aceite');
    await inDialog('Cancelar');
    expect(gateway.mcpCommands).toEqual([]);
    await click('Retirar o aceite');
    answering(gateway, unread);
    await inDialog('Retirar e desconectar');
    expect(gateway.mcpCommands).toEqual([['withdraw']]);
    expect(await screen.findByText('Aceite retirado. Apps desconectados.')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Antes de conectar' })).toBeTruthy();
    expect(screen.queryByText('Claude')).toBeNull();
  });
  it('[RF-IA-MCP-003] C05 Texto novo: diz que o aviso mudou e pede o aceite da versão nova', async () => {
    const gateway = await openMcp(granted({ notice: { currentVersion: 2, acceptedVersion: 1, acceptedAt: '2026-12-05T14:00:00Z' }, clients: [CLAUDE] }));
    expect(await screen.findByText('O aviso mudou')).toBeTruthy();
    await click('Entendi e quero conectar');
    expect(gateway.mcpCommands).toEqual([['accept', 2]]);
  });
});

describe('RF-IA-MCP-006 O que foi feito por MCP aparece em "Ações do assistente"', () => {
  const action = (summary: string, more: Partial<AssistantAction> = {}): AssistantAction => ({
    actionId: summary,
    occurredAt: '2026-11-28T12:00:00Z',
    summary,
    outcome: 'done',
    confirmation: 'none',
    client: { name: 'Claude' },
    ...more,
  });
  const line = async (...done: AssistantAction[]) => {
    const gateway = new ScriptedGateway();
    gateway.done = done;
    await open(gateway, undefined, '/assistant/actions');
    return (await screen.findAllByRole('listitem')).map((row) => row.textContent);
  };

  it('[RF-IA-MCP-006] C01 Ação com o nome do cliente e C04 Tentativa recusada', async () => {
    expect(await line(action('Excluiu a receita Sopa', { confirmation: 'confirmed' }), action('Criar um convite', { outcome: 'declined' }), action('Registrou a água', { client: undefined } as never))).toEqual([
      'Excluiu a receita Sopa28 nov · Confirmada por você · pelo ClaudeFeita',
      'Criar um convite28 nov · pelo ClaudeRecusada',
      'Registrou a água28 novFeita',
    ]);
  });
  it('[RF-IA-MCP-006] C02 Ação sobre um dependente: o nome de quem pediu', async () => {
    expect(await line(action('Registrou o lanche', { target: { displayName: 'Lia' }, requestedBy: 'Guilherme' }))).toEqual(['Registrou o lanchePara Lia · 28 nov · Pedido por Guilherme · pelo ClaudeFeita']);
  });
  it('[RF-IA-MCP-006] C03 Sem valores de saúde: a linha é só o resumo do serviço', async () => {
    const [row] = await line(action('Registrou o peso'));
    expect(row).toBe('Registrou o peso28 nov · pelo ClaudeFeita');
  });
});

describe('RF-IA-MCP-007 Ver e desconectar os clientes conectados', () => {
  it('[RF-IA-MCP-007] C01 Lista: nome, data da conexão e último uso, que falta até a primeira chamada', async () => {
    await openMcp(granted({ clients: [{ ...CLAUDE, lastUsedAt: yesterday() }, { ...CLAUDE, connectionId: 'm2', name: 'Outro' }] }));
    const rows = within(await screen.findByRole('region', { name: 'Apps conectados' })).getAllByRole('listitem');
    expect(rows.map((row) => row.querySelector('.mfp-list-item')?.textContent)).toEqual(['ClaudeConectado em 05/12/2026 · último uso: ontem, 12:40', 'OutroConectado em 05/12/2026']);
  });
  it('[RF-IA-MCP-007] C02 Desconectar: confirma, some da lista e a liberação continua', async () => {
    const gateway = await openMcp(granted({ clients: [CLAUDE] }));
    await screen.findByText('Claude');
    await click('Desconectar Claude');
    expect(within(screen.getByRole('alertdialog')).getByText('Desconectar Claude?')).toBeTruthy();
    answering(gateway, granted());
    await inDialog('Desconectar');
    expect(gateway.mcpCommands).toEqual([['disconnect', 'm1']]);
    expect(await screen.findByText('Claude desconectado')).toBeTruthy();
    expect(screen.getByText('Nenhum app conectado')).toBeTruthy();
    expect(button('Copiar endereço')).toBeTruthy();
  });
  it('[RF-IA-MCP-007] C03 Nenhum cliente: como conectar o primeiro', async () => {
    await openMcp(granted());
    expect((await screen.findAllByRole('heading', { level: 2 })).map((heading) => heading.textContent)).toEqual(['Como conectar', 'Apps conectados']);
    expect(screen.getByText('Siga os passos acima para conectar o primeiro.')).toBeTruthy();
  });
  it('[RF-IA-MCP-007] C04 Acesso retirado pela equipe: diz que não está liberado e o contato', async () => {
    await openMcp({ access: 'not_granted' });
    expect(await screen.findByText(/Escreva para support@my-family-pal\.com/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Falar com o suporte' }).getAttribute('href')).toBe('mailto:support@my-family-pal.com');
  });
  it('[RF-IA-MCP-007] C04 Acesso retirado pela equipe com a tela aberta: a recusa leva a ela', async () => {
    const gateway = await openMcp(granted({ clients: [CLAUDE] }));
    await screen.findByText('Claude');
    await click('Desconectar Claude');
    gateway.mcpResult = () => {
      gateway.mcp = { access: 'not_granted' };
      return Promise.reject(new Error('403'));
    };
    await inDialog('Desconectar');
    expect(await screen.findByRole('heading', { name: 'Acesso não liberado' })).toBeTruthy();
  });
});

describe('RF-IA-MCP-010 Permitir cada cliente de IA na primeira conexão', () => {
  const inHours = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();
  const muse = { connectionId: 'm9', name: 'Muse', site: 'agent.meta.ai', requestedAt: yesterday(), worksUntil: inHours(5) };
  const card = () => screen.findByRole('region', { name: 'Muse quer se conectar' });
  afterEach(() => void vi.unstubAllEnvs());

  it('[RF-IA-MCP-010] C01 Primeira conexão sem atrito: o pedido com o nome, o site, a hora e até quando funciona', async () => {
    await openMcp(granted({ clients: [CLAUDE], requests: [muse] }));
    const text = (await card()).textContent;
    expect(text).toContain('Site: agent.meta.ai · pedido: ontem, 12:40');
    expect(text).toMatch(/Funciona sem permissão até (hoje|amanhã), \d\d:\d\d\./);
    expect(text).toContain('O nome foi informado pelo próprio app.');
    expect(screen.getByRole('button', { name: 'Desconectar Claude' })).toBeTruthy();
  });
  it.each([
    ['feito de dia, vence no dia seguinte', 'America/Sao_Paulo', '2026-12-08T15:40:00Z', 'amanhã, 12:38'],
    ['um minuto antes da meia-noite', 'America/Sao_Paulo', '2026-12-09T02:59:00Z', 'amanhã, 12:38'],
    ['depois da meia-noite', 'America/Sao_Paulo', '2026-12-09T03:00:00Z', 'hoje, 12:38'],
    ['no mesmo instante, em outro fuso, onde já é o dia', 'Europe/Lisbon', '2026-12-09T02:59:00Z', 'hoje, 15:38'],
    ['no mesmo prazo, em outro fuso, onde ele já é do outro dia', 'Asia/Tokyo', '2026-12-09T03:00:00Z', 'amanhã, 00:38'],
  ])('[RF-IA-MCP-010] C01 Primeira conexão sem atrito: o dia do prazo, %s (DIV-2851)', async (_when, zone, now, until) => {
    vi.stubEnv('TZ', zone);
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(now) });
    await openMcp(granted({ requests: [{ ...muse, requestedAt: '2026-12-08T15:38:00Z', worksUntil: '2026-12-09T15:38:00Z' }] }));
    expect((await card()).textContent).toContain(`Funciona sem permissão até ${until}.`);
  });
  it('[RF-IA-MCP-010] C01 Primeira conexão sem atrito: um app do aparelho não tem site', async () => {
    const { site: _site, ...local } = muse;
    await openMcp(granted({ requests: [local] }));
    expect((await card()).textContent).toContain('um app no seu computador');
  });
  it('[RF-IA-MCP-010] C03 Período terminado: diz que o app parou e espera a permissão', async () => {
    await openMcp(granted({ requests: [{ ...muse, worksUntil: inHours(-1) }] }));
    expect((await card()).textContent).toContain('Ele parou e espera a sua permissão.');
    expect(screen.queryByText(/Funciona sem permissão/)).toBeNull();
  });
  it('[RF-IA-MCP-010] C04 Permitir: sai do pedido e entra em "Apps conectados"', async () => {
    const gateway = await openMcp(granted({ requests: [muse] }));
    await card();
    answering(gateway, granted({ clients: [{ ...CLAUDE, connectionId: 'm9', name: 'Muse' }] }));
    await click('Permitir Muse');
    expect(gateway.mcpCommands).toEqual([['allow', 'm9']]);
    expect(await screen.findByText('Muse conectado')).toBeTruthy();
    expect(screen.queryByText('Muse quer se conectar')).toBeNull();
    expect(screen.getByRole('button', { name: 'Desconectar Muse' })).toBeTruthy();
  });
  it('[RF-IA-MCP-010] C04 Permitir: a recusa do serviço não mostra o app como conectado', async () => {
    const gateway = await openMcp(granted({ requests: [muse] }));
    await card();
    gateway.mcpResult = () => Promise.reject(new Error('refused'));
    await click('Permitir Muse');
    expect(await screen.findByText('Não consegui concluir. Nada foi alterado.')).toBeTruthy();
    expect(await card()).toBeTruthy();
  });
  it('[RF-IA-MCP-010] C05 Recusar: o pedido some e nada entra em "Apps conectados"', async () => {
    const gateway = await openMcp(granted({ requests: [muse] }));
    await card();
    answering(gateway, granted());
    await click('Recusar Muse');
    expect(gateway.mcpCommands).toEqual([['refuse', 'm9']]);
    expect(await screen.findByText('Pedido recusado')).toBeTruthy();
    expect(screen.queryByText('Muse quer se conectar')).toBeNull();
    expect(screen.getByText('Nenhum app conectado')).toBeTruthy();
  });
  it('[RF-IA-MCP-010] C05 Recusar: o app permitido em outro aparelho continua conectado, e a tela não diz que recusou (DIV-2880)', async () => {
    const gateway = await openMcp(granted({ requests: [muse] }));
    await card();
    gateway.mcpResult = () => {
      gateway.mcp = granted({ clients: [{ ...CLAUDE, connectionId: 'm9', name: 'Muse' }] });
      return Promise.reject(new Error('allowed on another device'));
    };
    await click('Recusar Muse');
    expect(await screen.findByText('Não consegui concluir. Nada foi alterado.')).toBeTruthy();
    expect(screen.queryByText('Pedido recusado')).toBeNull();
    expect(await screen.findByRole('button', { name: 'Desconectar Muse' })).toBeTruthy();
    expect(screen.queryByText('Muse quer se conectar')).toBeNull();
  });
  it('[RF-IA-MCP-010] C03 Período terminado: com a tela aberta, o dia do prazo vira e o app para, sem outra leitura (DIV-2880)', async () => {
    vi.stubEnv('TZ', 'America/Sao_Paulo');
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: new Date('2026-12-09T02:59:00Z') });
    const gateway = await openMcp(granted({ requests: [{ ...muse, requestedAt: '2026-12-08T15:38:00Z', worksUntil: '2026-12-09T15:38:00Z' }] }));
    expect((await card()).textContent).toContain('até amanhã, 12:38.');
    const reads = vi.spyOn(gateway, 'mcpAccess');
    await act(async () => void vi.advanceTimersByTime(60_000));
    expect((await card()).textContent).toContain('até hoje, 12:38.');
    vi.setSystemTime(new Date('2026-12-09T15:37:30Z'));
    await act(async () => void vi.advanceTimersByTime(60_000));
    expect((await card()).textContent).toContain('Ele parou e espera a sua permissão.');
    expect(reads).not.toHaveBeenCalled();
  });
});
