// @vitest-environment jsdom
// On-screen keyboard and sheets in the shared components (RF-APP-TELA-001, RF-APP-TELA-002), with a fake
// `visualViewport`: what depends on real layout (nothing hidden behind the keyboard) is measured in a real
// browser by codigo/apps/web-app/tooling/check-keyboard.mjs.
import { act, cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ActionDock, Button, Checkbox, Chip, ChipGroup, DateField, Field, RestTimer, Screen, SelectField, Sheet, useKeyboardOpen } from '../src/index.ts';

const vv = Object.assign(new EventTarget(), { height: 768, offsetTop: 0, scale: 1 });
const root = document.documentElement;
const scrolled: Element[] = [];

const DATE_LABELS = {
  choose: 'Escolher data', today: 'Hoje', yesterday: 'Ontem', inMonths: (n: number) => `Em ${n} meses`, use: (d: string) => `Usar ${d}`,
  previousMonth: 'Mês anterior', nextMonth: 'Próximo mês', previousYear: 'Ano anterior', nextYear: 'Próximo ano', chooseMonth: 'escolher mês e ano',
  typeDate: 'Digitar', calendar: 'Calendário', mask: 'dd/mm/aaaa', invalid: 'Data inválida', dayToday: (day: string) => `${day}, hoje`,
};

const openKeyboard = (field: HTMLElement) => {
  act(() => {
    field.focus();
    vv.height = 400;
    vv.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(50);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  vv.height = 768;
  vv.scale = 1;
  scrolled.length = 0;
  Object.defineProperty(window, 'visualViewport', { configurable: true, value: vv });
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this);
  };
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  Object.defineProperty(window, 'visualViewport', { configurable: true, value: undefined });
});

describe('keyboard open', () => {
  const form = (onSave = () => undefined as void) =>
    render(
      <Screen dock={<ActionDock><Button onClick={onSave}>Continuar</Button></ActionDock>}>
        <Field label="Nome" help="Como a família chama" />
        <Field label="Sobrenome" help="Opcional" />
      </Screen>,
    );

  it('[RF-APP-TELA-001] C01 Campo no fim do formulário: the visible area is published and the whole field is brought into view', () => {
    form();
    expect(root.hasAttribute('data-mfp-keyboard')).toBe(false);
    const last = screen.getByLabelText(/Sobrenome/);
    openKeyboard(last);
    expect(root.hasAttribute('data-mfp-keyboard')).toBe(true);
    expect(root.style.getPropertyValue('--mfp-visible-height')).toBe('400px');
    expect(root.style.getPropertyValue('--mfp-visible-bottom')).toBe('368px');
    expect(scrolled).toContain(last.closest('.mfp-field'));
  });

  it('[RF-APP-TELA-001] C02 Ação principal com o teclado aberto: the press keeps the keyboard and the first tap acts', () => {
    const onSave = vi.fn();
    form(onSave);
    const button = screen.getByRole('button', { name: 'Continuar' });
    const before = createEvent.mouseDown(button);
    fireEvent(button, before);
    expect(before.defaultPrevented).toBe(false);
    const field = screen.getByLabelText(/Sobrenome/);
    openKeyboard(field);
    const press = createEvent.mouseDown(button);
    fireEvent(button, press);
    expect(press.defaultPrevented).toBe(true);
    fireEvent.click(button);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(field);
  });

  it('[RF-APP-TELA-001] C04 Passar para o próximo campo: moving the focus with the keyboard open brings the next field into view', () => {
    form();
    openKeyboard(screen.getByLabelText(/^Nome/));
    scrolled.length = 0;
    const next = screen.getByLabelText(/Sobrenome/);
    act(() => {
      next.focus();
      vi.advanceTimersByTime(50);
    });
    expect(root.hasAttribute('data-mfp-keyboard')).toBe(true);
    expect(scrolled[0]).toBe(next.closest('.mfp-field'));
  });

  it('pinch zoom is not a keyboard, and closing it restores the frame', () => {
    const Probe = () => <p>{useKeyboardOpen() ? 'open' : 'closed'}</p>;
    const { unmount } = render(<><Probe /><input aria-label="Busca" /></>);
    vv.scale = 2;
    openKeyboard(screen.getByLabelText('Busca'));
    expect(screen.getByText('closed')).toBeTruthy();
    vv.scale = 1;
    openKeyboard(screen.getByLabelText('Busca'));
    expect(screen.getByText('open')).toBeTruthy();
    act(() => {
      vv.height = 768;
      vv.dispatchEvent(new Event('resize'));
    });
    expect(screen.getByText('closed')).toBeTruthy();
    expect(root.hasAttribute('data-mfp-keyboard')).toBe(false);
    unmount();
  });

  it('[RF-APP-TELA-001] C03 Série do treino durante o descanso: the rest in one line keeps the time and can be skipped', () => {
    const onSkip = vi.fn();
    render(<RestTimer compact label="Descanso" remainingSeconds={58} totalSeconds={60} next="Depois: série 2" ariaLabel="Descanso: faltam 58 segundos" skipText="Pular" skipLabel="Pular descanso" onSkip={onSkip} />);
    expect(screen.getByRole('timer', { name: 'Descanso: faltam 58 segundos' }).textContent).toBe('Descanso00:58Pular');
    fireEvent.click(screen.getByRole('button', { name: 'Pular descanso' }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });
});

describe('sheet', () => {
  const touch = (y: number, x = 100) => ({ touches: [{ identifier: 1, clientX: x, clientY: y }] });
  const at = (type: 'touchStart' | 'touchMove' | 'touchEnd', el: Element, y: number, time: number, x?: number) => {
    const event = createEvent[type](el, type === 'touchEnd' ? { touches: [] } : touch(y, x));
    Object.defineProperty(event, 'timeStamp', { value: time });
    fireEvent(el, event);
    return event;
  };
  const drag = (el: Element, ys: readonly number[], step: number) => {
    at('touchStart', el, ys[0]!, 0);
    ys.slice(1).forEach((y, i) => at('touchMove', el, y, (i + 1) * step));
    at('touchEnd', el, 0, (ys.length - 1) * step + 1);
    act(() => void vi.advanceTimersByTime(300));
  };
  const onClose = vi.fn();
  beforeEach(() => {
    onClose.mockClear();
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 400 });
  });
  afterEach(() => {
    delete (HTMLElement.prototype as { offsetHeight?: number }).offsetHeight;
  });
  const options = ({ children = <p>Editar nome</p>, ...props }: Partial<Parameters<typeof Sheet>[0]> = {}) => {
    render(<Sheet open title="Pedro" onClose={onClose} {...props}>{children}</Sheet>);
    return screen.getByRole('dialog', { name: 'Pedro' });
  };

  it('[RF-APP-TELA-002] C01 Arrastar para fechar: follows the finger from the content and closes past half', () => {
    const sheet = options();
    const content = screen.getByText('Editar nome');
    at('touchStart', content, 100, 0);
    const move = at('touchMove', content, 220, 400);
    expect(move.defaultPrevented).toBe(true);
    expect(sheet.style.transform).toBe('translateY(120px)');
    at('touchMove', content, 320, 900);
    at('touchEnd', content, 0, 1200);
    act(() => void vi.advanceTimersByTime(300));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('[RF-APP-TELA-002] C01 Arrastar para fechar: a quick flick down closes before half', () => {
    options();
    drag(screen.getByRole('heading', { name: 'Pedro' }), [100, 130, 170], 16);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('[RF-APP-TELA-002] C02 Desistir de arrastar: a short slow drag goes back', () => {
    const sheet = options();
    drag(screen.getByText('Editar nome'), [100, 110, 140], 400);
    expect(onClose).not.toHaveBeenCalled();
    expect(sheet.style.transform).toBe('');
  });

  it('[RF-APP-TELA-002] C03 Folha com conteúdo rolado: the content scrolls, the sheet stays', () => {
    const sheet = options();
    const content = sheet.querySelector('.mfp-sheet__content')!;
    content.scrollTop = 80;
    at('touchStart', screen.getByText('Editar nome'), 100, 0);
    expect(at('touchMove', screen.getByText('Editar nome'), 400, 100).defaultPrevented).toBe(false);
    expect(sheet.style.transform).toBe('');
  });

  it('dragging up or sideways is for the content, and the side sheet is not dragged', () => {
    const sheet = options();
    at('touchStart', sheet, 300, 0);
    expect(at('touchMove', sheet, 290, 16).defaultPrevented).toBe(false);
    expect(at('touchMove', sheet, 500, 32).defaultPrevented).toBe(false);
    at('touchStart', sheet, 300, 0);
    expect(at('touchMove', sheet, 310, 16, 160).defaultPrevented).toBe(false);
    cleanup();
    const side = options({ side: true });
    at('touchStart', side, 100, 0);
    expect(at('touchMove', side, 300, 16).defaultPrevented).toBe(false);
  });

  it('[RF-APP-TELA-002] C04 Campo dentro da folha: the actions stay out of the scrolling content, and act on the first tap', () => {
    const sheet = options({ children: <Field label="Nome da família" />, actions: <Button>Salvar</Button> });
    openKeyboard(screen.getByLabelText('Nome da família'));
    expect(root.hasAttribute('data-mfp-keyboard')).toBe(true);
    const save = screen.getByRole('button', { name: 'Salvar' });
    expect(sheet.querySelector('.mfp-sheet__content')!.contains(save)).toBe(false);
    const press = createEvent.mouseDown(save);
    fireEvent(save, press);
    expect(press.defaultPrevented).toBe(true);
  });

  it('[RF-APP-TELA-002] C05 Enviando: dragging, the scrim, Esc and Fechar do nothing, and the focus stays', () => {
    const view = render(<Sheet open title="Renomear a família" onClose={onClose}><Field label="Nome" data-autofocus /></Sheet>);
    const field = screen.getByLabelText('Nome');
    expect(document.activeElement).toBe(field);
    view.rerender(<Sheet open title="Renomear a família" onClose={onClose} dismissible={false}><Field label="Nome" data-autofocus /></Sheet>);
    expect(document.activeElement).toBe(field);
    drag(screen.getByRole('heading', { name: 'Renomear a família' }), [100, 300, 500], 16);
    fireEvent.click(document.querySelector('.mfp-scrim')!);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Fechar' }).hasAttribute('disabled')).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
  });

  const Rename = () => {
    const [name, setName] = useState('Família Lima');
    return <Sheet open title="Renomear a família" onClose={onClose}><Field label="Nome" value={name} onChange={(e) => setName(e.target.value)} data-autofocus /></Sheet>;
  };

  it('[RF-APP-TELA-002] C06 Alteração não salva: dragging asks first; Continuar editando keeps what was typed, Descartar closes', () => {
    render(<Rename />);
    const field = screen.getByLabelText<HTMLInputElement>('Nome');
    fireEvent.change(field, { target: { value: 'Família Lima Souza' } });
    const handle = document.querySelector('.mfp-sheet__handle')!;
    drag(handle, [100, 300, 500], 16);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog', { name: 'Descartar o que você mudou?' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('Família Lima Souza');
    fireEvent.click(document.querySelector('.mfp-scrim')!);
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('[RF-APP-TELA-002] C06 Alteração não salva: with nothing changed, or only a search typed, it closes at once', () => {
    render(<Rename />);
    const field = screen.getByLabelText('Nome');
    fireEvent.change(field, { target: { value: 'X' } });
    fireEvent.change(field, { target: { value: 'Família Lima' } });
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    cleanup();
    options({ children: <input type="search" aria-label="Buscar" data-autofocus /> });
    fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'supino' } });
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  const question = () => screen.queryByRole('alertdialog', { name: 'Descartar o que você mudou?' });
  /** A real press: Safari does not focus what is not typed in, so the press alone has to be enough. */
  const press = (el: Element) => {
    fireEvent.pointerDown(el);
    fireEvent.click(el);
  };
  const Choices = () => {
    const [snack, setSnack] = useState(false);
    const [diet, setDiet] = useState('none');
    const [model, setModel] = useState('cycle');
    const [meal, setMeal] = useState('lunch');
    const [date, setDate] = useState('2026-12-17');
    return (
      <Sheet open title="Gerar cardápio" onClose={onClose} actions={<Button>Salvar</Button>}>
        <Checkbox label="Ceia" checked={snack} onChange={(e) => setSnack(e.target.checked)} />
        {['none', 'vegan'].map((id) => <Checkbox key={id} type="radio" name="diet" label={id} checked={diet === id} onChange={() => setDiet(id)} />)}
        <ChipGroup label="Modelo" single>
          {['cycle', 'weekly'].map((id) => <Chip key={id} mode="radio" selected={model === id} onClick={() => setModel(id)}>{id}</Chip>)}
        </ChipGroup>
        <SelectField label="Refeição" value={meal} onChange={(e) => setMeal(e.target.value)} options={[{ value: 'lunch', label: 'Almoço' }, { value: 'dinner', label: 'Jantar' }]} />
        <DateField label="Data" value={date} today="2026-12-17" shortcuts="record" presentation="popover" labels={DATE_LABELS} onChange={setDate} />
      </Sheet>
    );
  };
  const choices: ReadonlyArray<readonly [string, (changed: boolean) => void]> = [
    ['checkbox', () => press(screen.getByLabelText('Ceia'))],
    ['checkbox, pressed on its label', () => press(screen.getByText('Ceia'))],
    ['option', (changed) => press(screen.getByLabelText(changed ? 'vegan' : 'none'))],
    ['chip', (changed) => press(screen.getByRole('radio', { name: changed ? 'weekly' : 'cycle' }))],
    ['list', (changed) => {
      const list = screen.getByLabelText('Refeição');
      fireEvent.pointerDown(list);
      fireEvent.change(list, { target: { value: changed ? 'dinner' : 'lunch' } });
    }],
    ['date', (changed) => {
      press(document.querySelector('.mfp-date-field__button')!);
      press(screen.getByRole('button', { name: changed ? 'Ontem' : 'Hoje' }));
    }],
  ];

  it.each(choices)('[RF-APP-TELA-002] C08 Só uma escolha mudou: %s asks before discarding, and going back to the first choice closes at once', (_, choose) => {
    render(<Choices />);
    choose(true);
    fireEvent.click(document.querySelector('.mfp-scrim')!);
    expect(question()).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Continuar editando' }));
    expect(question()).toBeNull();
    choose(false);
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(question()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('[RF-APP-TELA-002] C08 Só uma escolha mudou: an option that already acts has nothing to discard', () => {
    const onPick = vi.fn();
    options({ children: <Button onClick={onPick}>Almoço de terça</Button> });
    press(screen.getByRole('button', { name: 'Almoço de terça' }));
    expect(onPick).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(question()).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('[RF-APP-TELA-002] C07 Fechar sem arrastar: Fechar and Esc close, and the focus goes back to where it was', () => {
    const Page = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Opções do Pedro</button>
          <Sheet open={open} title="Pedro" onClose={() => setOpen(false)}><p>Editar nome</p></Sheet>
        </>
      );
    };
    render(<Page />);
    const opener = screen.getByRole('button', { name: 'Opções do Pedro' });
    for (const close of [() => fireEvent.click(screen.getByRole('button', { name: 'Fechar' })), () => fireEvent.keyDown(document, { key: 'Escape' })]) {
      opener.focus();
      fireEvent.click(opener);
      expect(screen.getByRole('dialog', { name: 'Pedro' }).contains(document.activeElement)).toBe(true);
      close();
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(document.activeElement).toBe(opener);
    }
  });
});
