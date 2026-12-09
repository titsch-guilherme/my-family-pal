// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ActionDock,
  Avatar,
  Badge,
  Dialog,
  IconButton,
  ListItem,
  NavigationRail,
  ProgressBar,
  Sheet,
  SnackbarProvider,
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
    { id: 'family', label: 'Família', href: '/app/family', icon: <svg />, badge: '1 convite falhou' },
  ];

  it('TabBar e NavigationRail têm a mesma ordem e rótulos escritos', () => {
    render(<TabBar destinations={destinations} />);
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    expect([...nav.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Início', 'Família, 1 convite falhou']);
    cleanup();
    render(<NavigationRail destinations={destinations} expanded footer={<span>perfil</span>} />);
    expect(screen.getByRole('navigation').className).toBe('mfp-nav-rail mfp-nav-rail--expanded');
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
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(undo).toHaveBeenCalled();
    fireEvent.click(go);
    act(() => {
      vi.advanceTimersByTime(6100);
    });
    expect(screen.queryByRole('status')).toBeNull();
    vi.useRealTimers();
  });
});
