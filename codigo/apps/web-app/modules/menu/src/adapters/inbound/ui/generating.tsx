// "Gerando o cardápio" (RF-ALI-CARDAPIO-018, RN-ALI-CARDAPIO-023; prototype Cardapio, states gerando, gerandoDemorado and
// gerandoMovimentoReduzido): the scene of the module tour, one light phrase at a time and a bar that never promises the end.

import { Button, ModuleScene, useReducedMotion, type ModuleSceneName } from '@mfp/ui';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { t } from './texts.ts';
import './menu.css';

const PHRASES: ReadonlyArray<{ readonly text: () => string; readonly scene: ModuleSceneName }> = [
  { text: () => t.menu.waiting.recipes, scene: 'menu-recipes' },
  { text: () => t.menu.waiting.broccoli, scene: 'nutrition' },
  { text: () => t.menu.waiting.rice, scene: 'menu-scale' },
  { text: () => t.menu.waiting.seconds, scene: 'family' },
  { text: () => t.menu.waiting.pot, scene: 'menu-pot' },
  { text: () => t.menu.waiting.dessert, scene: 'menu-week' },
  { text: () => t.menu.waiting.bread, scene: 'nutrition' },
  { text: () => t.menu.waiting.protein, scene: 'menu-scale' },
  { text: () => t.menu.waiting.different, scene: 'menu-recipes' },
  { text: () => t.menu.waiting.seasoning, scene: 'menu-pot' },
  { text: () => t.menu.waiting.lunchbox, scene: 'family' },
  { text: () => t.menu.waiting.table, scene: 'menu-week' },
];
const SLOW = { text: () => t.menu.waiting.slow, scene: 'menu-pot' } as const;

export const PHRASE_MS = 1600;
const SLOW_MS = 15_000;
const LEAST_PHRASES = 3;
/** Long enough to see the bar complete. */
const FULL_BAR_MS = 400;

/** The first one always opens; the others are drawn again at each generation. */
function shuffled() {
  const [first, ...rest] = PHRASES as [(typeof PHRASES)[number], ...typeof PHRASES];
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j]!, rest[i]!];
  }
  return [first, ...rest];
}

/** On screen from the request to `onDone`, which comes after `ready` and the least number of phrases. */
export function GeneratingPanel({ ready, onDone }: { readonly ready: boolean; readonly onDone: () => void }) {
  const still = useReducedMotion();
  const [phrases] = useState(shuffled);
  const [turn, setTurn] = useState(0);
  const [slow, setSlow] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const next = setInterval(() => setTurn((n) => n + 1), PHRASE_MS);
    const late = setTimeout(() => setSlow(true), SLOW_MS);
    return () => {
      clearInterval(next);
      clearTimeout(late);
    };
  }, []);
  const complete = ready && (still || slow || turn >= LEAST_PHRASES);
  useEffect(() => {
    if (!complete) return;
    const timer = setTimeout(() => done.current(), still ? 0 : FULL_BAR_MS);
    return () => clearTimeout(timer);
  }, [complete, still]);

  const phrase = slow ? SLOW : phrases[turn % phrases.length]!;
  const percent = complete ? 100 : slow ? 92 : Math.min(92, Math.round((1 - 0.8 ** (turn + 1)) * 100));
  return (
    <section className="mfp-menu-generating" aria-label={t.menu.generatingTitle} aria-busy={!ready}>
      <div className="mfp-menu-generating__art">
        <ModuleScene scene={phrase.scene} still={still} />
      </div>
      <p className="mfp-visually-hidden" role="status">
        {ready ? t.menu.waiting.ready : t.menu.generatingTitle}
      </p>
      <div className="mfp-menu-generating__text" aria-hidden="true">
        <p key={slow ? 'slow' : turn} className="mfp-menu-generating__phrase">
          {phrase.text()}
          {slow ? null : '…'}
        </p>
      </div>
      <div className="mfp-progress mfp-menu-generating__bar" aria-hidden="true" style={{ '--mfp-progress-value': `${percent}%` } as CSSProperties}>
        <div className="mfp-progress__fill" />
      </div>
      <div className="mfp-menu-generating__foot">
        {ready && !complete ? (
          <Button variant="text" onClick={onDone}>
            {t.menu.waiting.seeNow}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
