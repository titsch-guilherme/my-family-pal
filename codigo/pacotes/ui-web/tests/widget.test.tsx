// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SetupGuide, WidgetCelebration, widgetClass, WidgetGrid, WidgetHead, WidgetMemberRing, widgetProgress } from '../src/index.ts';

afterEach(cleanup);

describe('Widget (design system)', () => {
  it('três formatos e três estados, com a cor do módulo', () => {
    expect(widgetClass({ format: 'rect', module: 'alimentacao' })).toBe('mfp-widget mfp-widget--rect mfp-widget--alimentacao');
    expect(widgetClass({ format: 'square', module: 'saude', empty: true })).toBe('mfp-widget mfp-widget--square mfp-widget--saude mfp-widget--empty');
    expect(widgetClass({ format: 'circle', done: true })).toBe('mfp-widget mfp-widget--circle mfp-widget--done');
    expect(widgetClass({ format: 'circle', streak: 'off' })).toBe('mfp-widget mfp-widget--circle mfp-widget--streak mfp-widget--off');
  });

  it('o anel vai de 0 a 100%, nunca além', () => {
    const value = (v: number) => (widgetProgress(v) as Record<string, string>)['--mfp-widget-value'];
    expect([value(-1), value(0.594), value(1.2)]).toEqual(['0%', '59%', '100%']);
  });

  it('o título com id nomeia a região, e o visto é só visual', () => {
    render(
      <WidgetGrid>
        <section aria-labelledby="w">
          <WidgetHead title="Diário" titleId="w" icon={<svg />} />
          <WidgetMemberRing value={1} done color="red">
            M
          </WidgetMemberRing>
        </section>
      </WidgetGrid>,
    );
    expect(screen.getByRole('region', { name: 'Diário' }).closest('.mfp-widget-area > .mfp-widget-grid')).toBeTruthy();
    expect(document.querySelector('.mfp-widget-member__done')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('a comemoração é anunciada; sem frase, só o título', () => {
    render(<WidgetCelebration title="Dia completo!" />);
    expect(screen.getByRole('status').textContent).toBe('Dia completo!');
  });

  it('SetupGuide com abas entre o título e o progresso', () => {
    render(<SetupGuide overline="Primeiros passos" title="Prepare" displayTitle tabs={<div role="tablist" />} steps={[]} progressLabel="p" progressText={() => ''} doneText="" />);
    expect(screen.getByRole('heading', { name: 'Prepare' }).className).toContain('mfp-card__title--display');
    expect(screen.getByRole('tablist').nextElementSibling?.querySelector('[role="progressbar"]')).toBeTruthy();
  });
});
