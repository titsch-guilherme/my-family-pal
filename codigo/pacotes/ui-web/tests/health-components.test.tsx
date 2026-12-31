// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Chip,
  ChipGroup,
  MuscleLegend,
  MuscleMap,
  ProgressChart,
  ProgressTable,
  RestTimer,
  SegmentedControl,
  SetRow,
  SetTable,
  SetTimer,
  StatGroup,
  StepProgress,
  formatClock,
} from '../src/index.ts';

afterEach(cleanup);

describe('Chip', () => {
  it('filtro usa aria-pressed com marca de seleção; escolha única usa role radio', () => {
    const onClick = vi.fn();
    render(
      <>
        <ChipGroup label="Grupo muscular">
          <Chip selected onClick={onClick}>
            Costas
          </Chip>
          <Chip>Peito</Chip>
        </ChipGroup>
        <ChipGroup label="Tipo" single>
          <Chip mode="radio" selected>
            Peso
          </Chip>
        </ChipGroup>
        <Chip mode="action">Histórico</Chip>
      </>,
    );
    const costas = screen.getByRole('button', { name: 'Costas' });
    expect(costas.getAttribute('aria-pressed')).toBe('true');
    expect(costas.querySelector('.mfp-chip__check')).not.toBeNull();
    fireEvent.click(costas);
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Peito' }).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByRole('radio', { name: 'Peso' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('button', { name: 'Histórico' }).hasAttribute('aria-pressed')).toBe(false);
    expect(screen.getByRole('radiogroup', { name: 'Tipo' })).toBeTruthy();
  });

  it('removível: o chip inteiro é um botão que tira a escolha, sem aria-pressed, com o × decorativo', () => {
    const onRemove = vi.fn();
    render(
      <Chip removable aria-label="Tirar o filtro Costas" onRemove={onRemove}>
        Costas
      </Chip>,
    );
    const chip = screen.getByRole('button', { name: 'Tirar o filtro Costas' });
    expect(chip.className).toContain('mfp-chip--removable');
    expect(chip.hasAttribute('aria-pressed')).toBe(false);
    expect(chip.querySelector('.mfp-chip__remove')?.getAttribute('aria-hidden')).toBe('true');
    fireEvent.click(chip);
    expect(onRemove).toHaveBeenCalledOnce();
  });
});

describe('SegmentedControl', () => {
  it('RNF-USAB-005 com letra grande, a opção atual começa à vista e volta a ela quando muda', () => {
    const names = ['Ativos', 'Concluídos', 'Arquivados'];
    const rects = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const at = names.indexOf(this.textContent ?? '');
      const scrolled = this.closest('.mfp-segmented')?.scrollLeft ?? 0;
      return at < 0 ? new DOMRect(0, 0, 200, 48) : new DOMRect(4 + at * 100 - scrolled, 4, 100, 40);
    });
    const control = (value: string) => <SegmentedControl label="Situação" value={value} items={names.map((label) => ({ id: label, label }))} />;
    const { rerender } = render(control('Arquivados'));
    const track = screen.getByRole('tablist', { name: 'Situação' });
    expect(track.scrollLeft).toBe(108);
    rerender(control('Ativos'));
    expect(track.scrollLeft).toBe(0);
    rects.mockRestore();
  });

  it('abas com aria-selected e mudança pelo clique; rádio com aria-checked', () => {
    const onChange = vi.fn();
    render(
      <>
        <SegmentedControl label="Métrica" value="1rm" onChange={onChange} items={[{ id: '1rm', label: '1RM' }, { id: 'load', label: 'Carga' }]} />
        <SegmentedControl label="Registro" mode="radio" value="reps" items={[{ id: 'reps', label: 'Reps' }]} />
      </>,
    );
    expect(screen.getByRole('tab', { name: '1RM' }).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('tab', { name: 'Carga' }));
    expect(onChange).toHaveBeenCalledWith('load');
    expect(screen.getByRole('radio', { name: 'Reps' }).getAttribute('aria-checked')).toBe('true');
  });
});

describe('MuscleMap', () => {
  it('pinta principal e auxiliar e nomeia as duas figuras', () => {
    const { container } = render(
      <>
        <MuscleMap primary={['back']} secondary={['chest', 'triceps']} frontCaption="Frente" backCaption="Costas" frontLabel="Frente: peito" backLabel="Costas: costas" />
        <MuscleLegend primary="Principal: costas" secondary="Auxiliar: peito" />
      </>,
    );
    expect(screen.getByRole('img', { name: 'Costas: costas' })).toBeTruthy();
    expect(container.querySelectorAll('.mm-part--primary')).toHaveLength(3);
    expect(container.querySelectorAll('.mm-part--secondary')).toHaveLength(4);
    expect(container.querySelector('.mfp-muscle-legend i.is-secondary')).not.toBeNull();
  });
});

describe('ProgressChart', () => {
  const points = [
    { value: 85.4, label: '13 out', valueText: '85,4 kg' },
    { value: 81.4, label: '8 dez', valueText: '81,4 kg' },
  ];
  it('posiciona pontos e alvo pelo domínio, cada ponto é um botão e o foco mostra o valor', () => {
    const onFocusPoint = vi.fn();
    const { container, rerender } = render(
      <ProgressChart title="Peso" points={points} domain={[77, 86]} yTicks={['86,0', '83,0', '80,0', '77,0']} xTicks={['13 out', '8 dez']} target={{ value: 78, label: 'Alvo 78,0 kg' }} summary="Peso: de 85,4 a 81,4" onFocusPoint={onFocusPoint} />,
    );
    expect(screen.getByRole('group', { name: 'Peso: de 85,4 a 81,4' })).toBeTruthy();
    expect((container.querySelector('.mfp-progress-chart__target-label') as HTMLElement).style.top).toBe('85.78%');
    expect((container.querySelector('.mfp-progress-chart__point') as HTMLElement).style.top).toBe('10.13%');
    fireEvent.click(screen.getByRole('button', { name: '8 dez: 81,4 kg' }));
    expect(onFocusPoint).toHaveBeenCalledWith(1);
    rerender(<ProgressChart title="Peso" points={points} domain={[77, 86]} yTicks={[]} xTicks={[]} summary="s" focused={1} />);
    expect(screen.getByRole('status').textContent).toBe('81,4 kg8 dez');
    expect(container.querySelector('.mfp-progress-chart__crosshair')).not.toBeNull();
  });
  it('um registro só: um ponto, sem linha, com a dica', () => {
    const { container } = render(<ProgressChart title="Peso" points={points.slice(0, 1)} domain={[84, 86]} yTicks={[]} xTicks={[]} summary="s" singleHint="Registre de novo" />);
    expect(container.querySelector('.mfp-progress-chart__line')).toBeNull();
    expect(screen.getByText('Registre de novo')).toBeTruthy();
    render(<ProgressTable dateLabel="Data" valueLabel="Valor" rows={[{ date: '8 dez', value: '81,4 kg' }]} />);
    expect(screen.getByRole('columnheader', { name: 'Valor' })).toBeTruthy();
  });
});

describe('RestTimer', () => {
  it('mostra o tempo, ajusta ±15 s e passa a "acabou" no fim', () => {
    const onAdjust = vi.fn();
    const { rerender } = render(
      <RestTimer label="Descanso" remainingSeconds={58} totalSeconds={60} next="Depois: série 2" ariaLabel="Descanso: faltam 58 segundos" minusLabel="Menos 15 segundos" plusLabel="Mais 15 segundos" minusText="−15 s" plusText="+15 s" onAdjust={onAdjust} />,
    );
    expect(screen.getByRole('timer', { name: 'Descanso: faltam 58 segundos' }).textContent).toContain('00:58');
    fireEvent.click(screen.getByRole('button', { name: 'Mais 15 segundos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Menos 15 segundos' }));
    expect(onAdjust.mock.calls).toEqual([[15], [-15]]);
    rerender(<RestTimer label="Descanso acabou" remainingSeconds={0} totalSeconds={60} done />);
    expect(screen.getByRole('status').textContent).toContain('00:00');
    expect(formatClock(125)).toBe('02:05');
  });
});

describe('SetTimer', () => {
  it('mostra o tempo sem anunciar cada segundo, com pausa e cancelar; no preparo, só cancelar', () => {
    const onTogglePause = vi.fn();
    const onCancel = vi.fn();
    const { rerender } = render(
      <SetTimer label="Série 1 de 3" time="0:18" meta="Alvo: 30 s" fraction={0.6} ariaLabel="Prancha, Série 1 de 3, 0:18" pauseText="Pausar" onTogglePause={onTogglePause} cancelText="Cancelar" onCancel={onCancel} />,
    );
    const timer = screen.getByRole('timer', { name: 'Prancha, Série 1 de 3, 0:18' });
    expect(timer.getAttribute('aria-live')).toBe('off');
    expect(timer.textContent).toContain('Alvo: 30 s');
    expect(timer.style.getPropertyValue('--mfp-set-timer-value')).toBe('0.600');
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect([onTogglePause.mock.calls.length, onCancel.mock.calls.length]).toEqual([1, 1]);
    rerender(<SetTimer label="Prepare-se" time="4" fraction={0} ariaLabel="Prancha, Prepare-se, 4" prepare cancelText="Cancelar" onCancel={onCancel} />);
    expect(screen.getByRole('timer').className).toBe('mfp-set-timer mfp-set-timer--prep');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});

describe('SetTable e SetRow', () => {
  it('linha atual é um formulário: Enter ou o check registram; feita e pendente são só leitura', () => {
    const onSubmit = vi.fn();
    const onChange = vi.fn();
    render(
      <SetTable label="Séries de Pullover" headers={{ index: 'Série', values: ['kg', 'Repetições'], done: 'Feita' }} addLabel="Adicionar série">
        <SetRow index={1} status="done" checkLabel="Feita" cells={[{ value: '14' }, { value: '14', record: 'Recorde' }]} />
        <SetRow index={2} status="current" checkLabel="Registrar série 2" onSubmit={onSubmit} cells={[{ value: '14', inputLabel: 'Carga da série 2', inputMode: 'decimal', onChange }, { value: '12', inputLabel: 'Repetições da série 2' }]} />
        <SetRow index={3} status="pending" checkLabel="Série 3" cells={[{ value: '14' }, { value: '12' }]} />
      </SetTable>,
    );
    expect(screen.getByRole('table', { name: 'Séries de Pullover' })).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Carga da série 2' }), { target: { value: '16' } });
    expect(onChange).toHaveBeenCalledWith('16');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar série 2' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Recorde')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Série 3' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Adicionar série' })).toBeTruthy();
  });

  it('com onSelect, o check de uma linha que não é a atual vira botão', () => {
    const onSelect = vi.fn();
    render(
      <SetTable label="Séries" headers={{ index: 'Série', values: ['Repetições'], done: 'Feita' }}>
        <SetRow index={1} status="done" checkLabel="Corrigir série 1" onSelect={onSelect} cells={[{ value: '6' }]} />
      </SetTable>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Corrigir série 1' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe('StatGroup e StepProgress', () => {
  it('estatísticas em dl; etapas com o atual marcado e rótulo visível', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <>
        <StatGroup stats={[{ label: 'Duração', value: '52 min' }, { label: 'Recordes', value: '2', accent: true }, { label: 'Prazo', value: '31 mar', detail: 'faltam 113 dias' }]} />
        <StepProgress label="Exercícios" caption="Exercício 2 de 3" onSelect={onSelect} steps={[{ label: 'Ex 1 (feito)', status: 'done' }, { label: 'Ex 2 (atual)', status: 'current' }, { label: 'Ex 3', status: 'skipped' }]} />
      </>,
    );
    expect(container.querySelector('.mfp-stat--accent dd')?.textContent).toBe('2');
    expect(container.querySelector('.mfp-stat__detail')?.textContent).toBe('faltam 113 dias');
    expect(screen.getByRole('button', { name: 'Ex 2 (atual)' }).getAttribute('aria-current')).toBe('step');
    fireEvent.click(screen.getByRole('button', { name: 'Ex 3' }));
    expect(onSelect).toHaveBeenCalledWith(2);
    expect(screen.getByText('Exercício 2 de 3')).toBeTruthy();
  });
});

describe('Execução do treino, r23', () => {
  it('RestTimer em pausa: marca o estado, retoma e oferece guardar o descanso', () => {
    const onTogglePause = vi.fn();
    const onKeep = vi.fn();
    const { container, rerender } = render(
      <RestTimer label="Descanso em pausa" remainingSeconds={40} totalSeconds={60} ariaLabel="Descanso em pausa em 40 segundos" paused pauseText="Retomar" onTogglePause={onTogglePause} keepText="Usar 1:15 sempre" onKeep={onKeep} />,
    );
    expect(container.querySelector('.mfp-rest-timer--paused')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retomar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Usar 1:15 sempre' }));
    expect(onTogglePause).toHaveBeenCalledTimes(1);
    expect(onKeep).toHaveBeenCalledTimes(1);
    rerender(<RestTimer label="Descanso" remainingSeconds={40} totalSeconds={60} pauseText="Pausar" onTogglePause={onTogglePause} />);
    expect(container.querySelector('.mfp-rest-timer--paused')).toBeNull();
    expect(screen.queryByRole('button', { name: /sempre$/ })).toBeNull();
  });

  it('SetTable remove série ao lado de adicionar; SetRow sem rótulo não tem check', () => {
    const onRemove = vi.fn();
    render(
      <SetTable label="Séries" headers={{ index: 'Série', values: ['Repetições'], done: 'Feita' }} addLabel="Adicionar série" onAdd={() => undefined} removeLabel="Remover série" onRemove={onRemove}>
        <SetRow index={1} status="pending" cells={[{ value: '6' }]} />
      </SetTable>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Remover série' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('SetRow avisa quando o teclado fecha, e não quando o foco vai para outro controle', () => {
    const onDismiss = vi.fn();
    render(
      <>
        <SetRow index={1} status="current" checkLabel="Registrar série 1" onSubmit={() => undefined} onDismiss={onDismiss} cells={[{ value: '14', inputLabel: 'Carga' }, { value: '12', inputLabel: 'Repetições' }]} />
        <button type="button">Histórico</button>
      </>,
    );
    const load = screen.getByLabelText('Carga');
    fireEvent.blur(load, { relatedTarget: screen.getByLabelText('Repetições') });
    const other = screen.getByRole('button', { name: 'Histórico' });
    fireEvent.pointerDown(other);
    fireEvent.blur(load);
    expect(onDismiss).not.toHaveBeenCalled();
    // A touch on an empty area of the page closes the keyboard.
    fireEvent.pointerDown(document.body);
    fireEvent.blur(load);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('StepProgress mostra a etapa feita em parte e o resumo como última, que pode estar indisponível', () => {
    const onSelect = vi.fn();
    const steps = [{ label: 'Ex 1 (2 de 3 séries feitas)', status: 'partial' }, { label: 'Resumo', status: 'pending', summary: true, disabled: true }] as const;
    const { container } = render(<StepProgress label="Exercícios" onSelect={onSelect} steps={steps} />);
    expect(container.querySelector('[class*="--partial"]')).toBeTruthy();
    expect(container.querySelector('[class*="--summary"]')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Resumo' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
