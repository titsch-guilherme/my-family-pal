// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AboveNavigationProvider,
  ActionDock,
  Avatar,
  Badge,
  Dialog,
  IconButton,
  ListItem,
  ListItemIcon,
  NavigationRail,
  ProgressBar,
  Sheet,
  SnackbarProvider,
  SectionNav,
  TabBar,
  TopBar,
  avatarToneFor,
  useSnackbar,
} from '../src/index.ts';

afterEach(cleanup);

describe('Avatar', () => {
  it('é decorativo ao lado do nome e nomeado quando sozinho; tom estável por pessoa', () => {
    const { container } = render(<Avatar name="guilherme" />);
    const avatar = container.querySelector('.mfp-avatar');
    expect(avatar?.textContent).toBe('G');
    expect(avatar?.getAttribute('aria-hidden')).toBe('true');
    expect(avatar?.className).toContain(`mfp-avatar--tone-${avatarToneFor('guilherme')}`);
    render(<Avatar name="Pedro" decorative={false} placeholder size="lg" />);
    expect(screen.getByRole('img', { name: 'Pedro' }).className).toContain('mfp-avatar--placeholder');
  });
});

describe('Badge, IconButton, ProgressBar', () => {
  it('texto do estado, rótulo obrigatório e valores ARIA', () => {
    render(
      <>
        <Badge tone="info">Pendente</Badge>
        <IconButton label="Remover Pedro">x</IconButton>
        <ProgressBar label="Carregando membros" />
        <ProgressBar label="Meta" value={62} valueText="62% concluído" />
      </>,
    );
    expect(screen.getByText('Pendente').className).toBe('mfp-badge mfp-badge--info');
    expect(screen.getByRole('button', { name: 'Remover Pedro' }).className).toBe('mfp-icon-button');
    expect(screen.getByRole('progressbar', { name: 'Carregando membros' }).getAttribute('aria-valuenow')).toBeNull();
    const meta = screen.getByRole('progressbar', { name: 'Meta' });
    expect(meta.getAttribute('aria-valuenow')).toBe('62');
    expect(meta.getAttribute('aria-valuetext')).toBe('62% concluído');
  });
});

describe('ListItem', () => {
  it('ListItemIcon: caixa de 44 px neutra, do módulo ou danger (linha destrutiva)', () => {
    render(
      <>
        <ListItemIcon module="saude">a</ListItemIcon>
        <ListItemIcon tone="danger">b</ListItemIcon>
      </>,
    );
    const [saude, danger] = [screen.getByText('a'), screen.getByText('b')];
    expect(saude.className).toBe('mfp-list-item__icon mfp-list-item__icon--saude');
    expect(danger.style.background).toBe('var(--mfp-danger-bg)');
    expect(danger.style.color).toBe('var(--mfp-danger-fg)');
  });
  it('uma única ação por linha, com título, meta, selo e chevron', () => {
    const onClick = vi.fn();
    render(<ListItem as="button" title="Pedro" meta="Convite enviado" trailing={<Badge>Pendente</Badge>} chevron onClick={onClick} />);
    const row = screen.getByRole('button', { name: /Pedro/ });
    fireEvent.click(row);
    expect(onClick).toHaveBeenCalled();
    expect(row.querySelector('.mfp-list-item__chevron')).not.toBeNull();
  });
});

describe('navegação', () => {
  const destinations = [
    { id: 'home', label: 'Início', href: '/app/home', icon: <svg /> },
    { id: 'family', label: 'Família', href: '/app/family', icon: <svg />, badge: { count: 1, label: '1 convite falhou' }, current: true },
  ];

  it('TabBar e NavigationRail têm a mesma ordem e rótulos escritos', () => {
    render(<TabBar destinations={destinations} />);
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    expect([...nav.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Início', '1Família, 1 convite falhou']);
    expect(nav.querySelector('.mfp-tab-bar__badge')?.getAttribute('aria-hidden')).toBe('true');
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toContain('Família');
    cleanup();
    render(<NavigationRail destinations={destinations} expanded footer={<span>perfil</span>} />);
    expect(screen.getByRole('navigation').className).toBe('mfp-nav-rail mfp-nav-rail--expanded');
    expect(screen.getByRole('navigation').querySelector('.mfp-nav-rail__badge')?.textContent).toBe('1');
  });

  it('gaveta lista as seções do destino atual; SectionNav marca a seção atual', () => {
    const sections = [
      { id: 'workouts', label: 'Treinos', href: '/app/workouts' },
      { id: 'goals', label: 'Objetivos', href: '/app/goals', current: true },
    ];
    render(<NavigationRail destinations={destinations} expanded sections={sections} />);
    expect([...document.querySelectorAll('.mfp-nav-rail__section')].map((a) => a.textContent)).toEqual(['Treinos', 'Objetivos']);
    cleanup();
    render(<SectionNav label="Seções de saúde" sections={sections} />);
    const nav = screen.getByRole('navigation', { name: 'Seções de saúde' });
    expect(nav.className).toBe('mfp-segmented');
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe('Objetivos');
  });

  it('[RF-APP-NAV-004] C03 o destino aberto pelo teclado continua com o foco quando a gaveta passa a listar as suas seções', () => {
    // Found by the module 00 journey: the link of the destination was mounted again when it became the current one
    // with sections, and the focus fell back to the page, so Tab started over from the top.
    const sections = [{ id: 'workouts', label: 'Treinos', href: '/app/workouts', current: true }];
    const at = (current: string) => destinations.map((d) => ({ ...d, current: d.id === current }));
    const { rerender } = render(<NavigationRail destinations={at('family')} expanded />);
    const link = screen.getByRole('link', { name: 'Início' });
    link.focus();
    rerender(<NavigationRail destinations={at('home')} expanded sections={sections} />);
    expect(screen.getByRole('link', { name: 'Início' })).toBe(link);
    expect(document.activeElement).toBe(link);
    expect(screen.getByRole('link', { name: 'Treinos' })).toBeTruthy();
    rerender(<NavigationRail destinations={at('family')} expanded />);
    expect(document.activeElement).toBe(link);
  });

  it('TopBar tem o h1 da tela; ActionDock segura a ação principal', () => {
    render(
      <>
        <TopBar title="Família" overline="Família Silva" actions={<IconButton label="Convidar">+</IconButton>} />
        <ActionDock withTabBar>
          <button type="button">Adicionar membro</button>
        </ActionDock>
      </>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Família' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Adicionar membro' }).parentElement?.className).toBe('mfp-action-dock mfp-action-dock--with-tabbar');
  });
});

describe('Sheet e Dialog', () => {
  it('Sheet é modal nomeada pelo título, foca dentro e fecha com Esc', () => {
    const onClose = vi.fn();
    render(
      <Sheet open title="Adicionar membro" onClose={onClose} actions={<button type="button">Continuar</button>}>
        <input aria-label="Nome" data-autofocus />
      </Sheet>,
    );
    const sheet = screen.getByRole('dialog', { name: 'Adicionar membro' });
    expect(sheet.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(screen.getByLabelText('Nome'));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Sheet com ilustração: a ilustração vem antes do título centrado', () => {
    render(
      <Sheet open title="Quer um aviso?" onClose={() => undefined} illustration={<svg data-testid="art" aria-hidden="true" />}>
        <p>Corpo</p>
      </Sheet>,
    );
    const sheet = screen.getByRole('dialog', { name: 'Quer um aviso?' });
    const art = screen.getByTestId('art');
    expect(sheet.querySelector('.mfp-sheet__illustration')?.contains(art)).toBe(true);
    expect(sheet.querySelector('.mfp-sheet__header--centered')).toBeTruthy();
    expect(art.compareDocumentPosition(screen.getByRole('heading', { name: 'Quer um aviso?' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('Dialog de confirmação é alertdialog descrito pelo corpo e não fecha durante ação destrutiva', () => {
    const onClose = vi.fn();
    render(<Dialog open title="Remover Pedro?" body="Ele perde o acesso." onClose={onClose} dismissible={false} actions={<button type="button">Remover</button>} />);
    const dialog = screen.getByRole('alertdialog', { name: 'Remover Pedro?' });
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('Snackbar', () => {
  function Trigger() {
    const show = useSnackbar();
    return (
      <button type="button" onClick={() => show({ text: 'Convite cancelado', action: { label: 'Desfazer', onAction: undo } })}>
        go
      </button>
    );
  }
  const undo = vi.fn();

  it('aparece sem roubar o foco, executa a ação e some sozinha', () => {
    vi.useFakeTimers();
    render(
      <SnackbarProvider>
        <Trigger />
      </SnackbarProvider>,
    );
    const go = screen.getByRole('button', { name: 'go' });
    go.focus();
    fireEvent.click(go);
    expect(screen.getByRole('status').textContent).toContain('Convite cancelado');
    expect(document.activeElement).toBe(go);
    expect(screen.queryByRole('button', { name: 'Fechar' }), 'a snackbar that dismisses itself has no close button').toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(undo).toHaveBeenCalled();
    fireEvent.click(go);
    act(() => {
      vi.advanceTimersByTime(6100);
    });
    expect(screen.queryByRole('status')).toBeNull();
    vi.useRealTimers();
  });

  function ErrorTrigger() {
    const show = useSnackbar();
    return (
      <button type="button" onClick={() => show({ text: 'Não foi possível salvar.', tone: 'error' })}>
        go
      </button>
    );
  }

  it('o botão de fechar usa o rótulo do idioma da interface que o provedor recebe', () => {
    // Only the error snackbar, which does not dismiss itself, has a close button (approved Snackbar component).
    render(
      <SnackbarProvider closeLabel="Close">
        <ErrorTrigger />
      </SnackbarProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'go' }));
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Fechar' })).toBeNull();
  });
});

describe('AboveNavigationProvider', () => {
  const bar = <a href="#s">Treino</a>;
  const order = () => [...document.querySelectorAll('[data-at], a')].map((e) => e.getAttribute('data-at') ?? 'bar');

  it('[RF-SAU-EXECUCAO-015] C01 o cartão fecha a área de conteúdo quando a tela não tem ActionDock', () => {
    render(<AboveNavigationProvider content={bar}><p data-at="tela" /></AboveNavigationProvider>);
    expect(order()).toEqual(['tela', 'bar']);
  });

  it('[RF-SAU-EXECUCAO-015] C01 com ActionDock o cartão fica acima dela, uma vez só, e volta ao rodapé quando ela sai', () => {
    const screenWith = (docks: number) => (
      <AboveNavigationProvider content={bar}>
        <p data-at="tela" />
        <div role="dialog">
          <ActionDock data-at="folha" />
        </div>
        {Array.from({ length: docks }, (_, i) => <ActionDock key={i} data-at={`dock${i}`} />)}
      </AboveNavigationProvider>
    );
    const { rerender } = render(screenWith(2));
    expect(order()).toEqual(['tela', 'folha', 'bar', 'dock0', 'dock1']);
    rerender(screenWith(0));
    expect(order()).toEqual(['tela', 'folha', 'bar']);
  });
});
