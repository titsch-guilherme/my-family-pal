// @vitest-environment jsdom
// Conversation with the assistant (components in 3-aprovado/ChatBubble, ConfirmCard, ProposalCard and Composer; ChatFeedback of telas/assistente-ia/Assistente).
import { cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, Chat, ChatBubble, ChatFeedback, ChatResult, ChatStatus, Composer, ConfirmCard, ProposalCard, ViewCard, type ComposerProps } from '../src/index.ts';

afterEach(cleanup);

describe('ChatBubble', () => {
  it('says who wrote it to screen readers and keeps the time in the bubble', () => {
    render(
      <Chat label="Conversa com o assistente">
        <ChatBubble from="user" authorLabel="Você disse" meta="19:41">
          o que tem no cardápio de hoje?
        </ChatBubble>
      </Chat>,
    );
    const log = screen.getByRole('log', { name: 'Conversa com o assistente' });
    expect(within(log).getByText('Você disse').className).toBe('mfp-visually-hidden');
    expect(within(log).getByText('19:41').className).toBe('mfp-chat-bubble__meta');
  });

  it('is busy while the text arrives, and announces an error right away', () => {
    const { container, rerender } = render(
      <ChatBubble from="assistant" streaming>
        Vocês têm 3 receitas
      </ChatBubble>,
    );
    expect(container.firstElementChild!.getAttribute('aria-busy')).toBe('true');
    rerender(<ChatBubble from="assistant">Vocês têm 3 receitas</ChatBubble>);
    expect(container.firstElementChild!.hasAttribute('aria-busy')).toBe(false);
    rerender(<ChatBubble from="error">Não consegui concluir.</ChatBubble>);
    expect(screen.getByRole('alert').textContent).toBe('Não consegui concluir.');
  });

  it('writes paragraphs, lists and bold', () => {
    const { container } = render(<ChatBubble from="assistant">{'Vocês têm **duas** receitas:\n\n- Frango ao curry\n\n- Sopa\n\nQual delas?\nPosso abrir.'}</ChatBubble>);
    expect(container.querySelector('strong')!.textContent).toBe('duas');
    expect(container.querySelectorAll('ul')).toHaveLength(1);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Frango ao curry', 'Sopa']);
    expect(container.querySelectorAll('p')).toHaveLength(2);
    expect(container.querySelectorAll('p br')).toHaveLength(1);
  });

  it('keeps the numbers of a list that a paragraph splits', () => {
    const { container } = render(<ChatBubble from="assistant">{'1. Separar\nEm seguida:\n2. Assar'}</ChatBubble>);
    expect([...container.querySelectorAll('ol')].map((list) => list.start)).toEqual([1, 2]);
  });

  it('shows links and HTML from the model as plain characters', () => {
    const text = '[clique](https://example.com) <img src=x onerror=alert(1)>';
    const { container } = render(<ChatBubble from="assistant">{text}</ChatBubble>);
    expect(container.querySelector('a, img')).toBeNull();
    expect(container.querySelector('p')!.textContent).toBe(text);
  });
});

describe('ChatStatus and ChatResult', () => {
  it('announces the tool in use and shows the object with its actions', () => {
    const { container } = render(
      <>
        <ChatStatus>Consultando seus dados…</ChatStatus>
        <ChatResult title="Peso da Marina" meta="62 kg · hoje" icon={<svg />} tone="health" actions={<Button>Abrir</Button>} />
      </>,
    );
    expect(screen.getByRole('status').textContent).toBe('Consultando seus dados…');
    expect(container.querySelector('.mfp-chat-result__icon--saude')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Abrir' }).closest('.mfp-chat-actions')).not.toBeNull();
  });
});

describe('ProposalCard', () => {
  const card = {
    header: 'Proposta de refeição',
    title: 'Lanche da tarde',
    items: [{ title: 'Banana prata', detail: '1 unidade (86 g) · 79 kcal' }, { title: 'Pão de queijo da padaria', badge: <span>Não encontrado</span>, attention: true }],
    actions: <Button>Registrar</Button>,
  };

  it('is named by its title and shows all that will be saved', () => {
    render(<ProposalCard {...card} subtitle="Hoje, 8 de dezembro" total={{ label: 'Total', value: '79 kcal' }} notice="Contém um alérgeno." target={{ name: 'Lia', text: 'Para Lia' }} />);
    const region = screen.getByRole('region', { name: 'Lanche da tarde' });
    expect(within(region).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Banana prata1 unidade (86 g) · 79 kcal', 'Pão de queijo da padariaNão encontrado']);
    for (const text of ['Hoje, 8 de dezembro', 'Para Lia', '79 kcal', 'Contém um alérgeno.']) expect(within(region).getByText(text)).toBeTruthy();
    expect(region.querySelectorAll('.mfp-proposal-card__item--attention')).toHaveLength(1);
    expect(document.activeElement).toBe(document.body);
  });

  it('lists the exercises of a workout in order, and says it was resolved', () => {
    const { container } = render(<ProposalCard {...card} resolved items={[{ title: 'A · Peito', lines: ['Supino', 'Crucifixo'] }]} />);
    expect([...container.querySelectorAll('ol > li')].map((line) => line.textContent)).toEqual(['Supino', 'Crucifixo']);
    expect(container.querySelector('.mfp-proposal-card--resolved')).not.toBeNull();
  });
});

describe('ViewCard', () => {
  it('is named by its title, and a value over the goal fills the bar without leaving it', () => {
    const { container } = render(
      <ViewCard kind="day-summary" header="Resumo do dia" title="Hoje" target={{ name: 'Lia' }} energy={{ value: '2.400 kcal', goal: '2.000 kcal', ratio: 1.2 }} macros={[{ label: 'Gordura', value: '90 g', goal: '60 g', ratio: 1.5, tone: 'fat' }]} />,
    );
    const region = screen.getByRole('region', { name: 'Hoje' });
    for (const text of ['Resumo do dia', 'Lia', '2.400 kcal', '/ 60 g']) expect(within(region).getByText(text)).toBeTruthy();
    expect(container.querySelector<HTMLElement>('.mfp-view-card__energy')?.style.getPropertyValue('--mfp-energy-value')).toBe('1');
    expect(container.querySelector<HTMLElement>('.mfp-view-card__bar > span')?.style.getPropertyValue('--mfp-macro-value')).toBe('100%');
  });

  it('shows only the empty text when there is no data, and draws no line with one value', () => {
    const { container, rerender } = render(<ViewCard kind="day-summary" header="Resumo do dia" title="Hoje" empty="Nada registrado hoje." rows={[{ title: 'Almoço' }]} />);
    expect(screen.getByText('Nada registrado hoje.')).toBeTruthy();
    expect(screen.queryByRole('list')).toBeNull();
    rerender(<ViewCard kind="measure-trend" header="Evolução" title="Peso" trend={[82]} />);
    expect(container.querySelector('svg polyline')).toBeNull();
    rerender(<ViewCard kind="measure-trend" header="Evolução" title="Peso" trend={[82, 82]} />);
    expect(container.querySelector('svg polyline')?.getAttribute('points')).toBe('0.0,64.0 300.0,64.0');
  });
});

describe('ConfirmCard', () => {
  const card = {
    header: 'Confirmação necessária',
    title: 'Cancelar o convite de Pedro',
    actor: { name: 'Guilherme', text: 'Em nome de Guilherme' },
    actions: <Button>Confirmar</Button>,
  };

  it('is named by its title and says what changes and in whose name', () => {
    render(<ConfirmCard {...card} details={[{ label: 'Quem', value: 'Pedro' }]} />);
    const region = screen.getByRole('region', { name: 'Cancelar o convite de Pedro' });
    expect(within(region).getByRole('term').textContent).toBe('Quem');
    expect(within(region).getByRole('definition').textContent).toBe('Pedro');
    expect(within(region).getByText('Em nome de Guilherme')).toBeTruthy();
  });

  it('does not take the focus to the confirm button when it appears', () => {
    render(<ConfirmCard {...card} />);
    expect(document.activeElement).toBe(document.body);
  });

  it('lists every change of a batch and the consequence of a destructive one', () => {
    const { container } = render(<ConfirmCard {...card} destructive changes={['A', 'B']} consequence="Isso não pode ser desfeito." />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Isso não pode ser desfeito.')).toBeTruthy();
    expect(container.querySelector('.mfp-confirm-card--destructive')).not.toBeNull();
  });

  it('loses the danger border once resolved', () => {
    const { container } = render(<ConfirmCard {...card} destructive resolved actions="Cancelada" />);
    expect(container.firstElementChild!.className).toBe('mfp-confirm-card mfp-confirm-card--resolved');
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Composer', () => {
  const labels = { input: 'Mensagem para o assistente', placeholder: 'Mensagem', send: 'Enviar', stop: 'Parar' };
  function Harness({ initial = '', ...props }: Partial<ComposerProps> & { readonly initial?: string }) {
    const [value, setValue] = useState(initial);
    return <Composer labels={labels} value={value} onChange={setValue} onSend={() => undefined} {...props} />;
  }
  const field = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mensagem para o assistente' });
  const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

  it('only sends when there is something written', () => {
    const onSend = vi.fn();
    render(<Harness onSend={onSend} />);
    expect(button('Enviar').disabled).toBe(true);
    fireEvent.change(field(), { target: { value: '   ' } });
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.change(field(), { target: { value: ' oi ' } });
    fireEvent.click(button('Enviar'));
    expect(onSend).toHaveBeenCalledExactlyOnceWith('oi');
  });

  it('sends what goes with the message without a text, once it is ready', () => {
    const onSend = vi.fn();
    const { rerender } = render(<Harness onSend={onSend} waiting attachment={<p>Foto</p>} />);
    expect(field().disabled).toBe(false);
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
    rerender(<Harness onSend={onSend} attachment={<p>Foto</p>} />);
    fireEvent.click(button('Enviar'));
    expect(onSend).toHaveBeenCalledExactlyOnceWith('');
  });

  it('says what the field is doing', () => {
    render(<Harness status="Ouvindo…" />);
    expect(screen.getByRole('status').textContent).toBe('Ouvindo…');
  });

  it('Enter sends; Shift+Enter and the Enter of an input method do not', () => {
    const onSend = vi.fn();
    render(<Harness initial="oi" onSend={onSend} />);
    const shift = createEvent.keyDown(field(), { key: 'Enter', shiftKey: true });
    fireEvent(field(), shift);
    expect(shift.defaultPrevented).toBe(false);
    fireEvent.keyDown(field(), { key: 'Enter', isComposing: true });
    fireEvent.keyDown(field(), { key: 'Enter', keyCode: 229 }); // Safari
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).toHaveBeenCalledOnce();
  });

  it('turns into stop while a response arrives, keeps the focus and lets the next message be written', () => {
    const onSend = vi.fn();
    const onStop = vi.fn();
    const { rerender } = render(<Harness initial="oi" onSend={onSend} onStop={onStop} />);
    button('Enviar').focus();
    rerender(<Harness initial="oi" responding onSend={onSend} onStop={onStop} />);
    expect(document.activeElement).toBe(button('Parar'));
    fireEvent.change(field(), { target: { value: 'e amanhã?' } });
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
    expect(field().value).toBe('e amanhã?');
    fireEvent.click(button('Parar'));
    expect(onStop).toHaveBeenCalledOnce();
  });

  it('blocks a text over the limit without touching it, and says so', () => {
    const onSend = vi.fn();
    render(<Harness initial="longo" overLimit="2.140 de 2.000 caracteres" context="Em nome de Guilherme" onSend={onSend} />);
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
    expect(field().value).toBe('longo');
    expect(button('Enviar').disabled).toBe(true);
    const described = field().getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent);
    expect(described).toEqual(['2.140 de 2.000 caracteres', 'Em nome de Guilherme']);
  });

  it('is off as a whole when disabled, with the reason read after the field', () => {
    render(<Harness initial="oi" disabled context="Sem conexão" />);
    expect(field().disabled).toBe(true);
    expect(button('Enviar').disabled).toBe(true);
    expect(document.getElementById(field().getAttribute('aria-describedby')!)!.textContent).toBe('Sem conexão');
  });
});

describe('ChatFeedback', () => {
  it('asks why only when it did not help, and forgets it when the mark is taken back', () => {
    const onRate = vi.fn();
    const labels = { group: 'Avaliar', helped: 'Ajudou', notHelped: 'Não ajudou', thanks: 'Obrigado', reasonTitle: 'O que aconteceu?', share: 'Enviar esta conversa', send: 'Enviar' };
    const feedback = (rating?: 'helped' | 'not_helped') => <ChatFeedback rating={rating} labels={labels} reasons={[{ id: 'other', label: 'Outro' }]} onRate={onRate} onDetail={vi.fn()} />;
    const { rerender } = render(feedback());
    expect(screen.getByRole('group', { name: 'Avaliar' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Não ajudou' }));
    rerender(feedback('not_helped'));
    fireEvent.click(screen.getByRole('button', { name: 'Outro' }));
    fireEvent.click(screen.getByRole('button', { name: 'Não ajudou' }));
    rerender(feedback());
    expect(screen.queryByRole('region', { name: 'O que aconteceu?' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Não ajudou' }));
    rerender(feedback('not_helped'));
    expect(screen.getByRole('button', { name: 'Outro' }).getAttribute('aria-pressed')).toBe('false');
    expect(onRate.mock.calls).toEqual([['not_helped'], [undefined], ['not_helped']]);
  });
});
