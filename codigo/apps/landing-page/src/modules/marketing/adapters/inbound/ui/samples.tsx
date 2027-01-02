// Pieces of the real app shown as pictures (aria-hidden), built with the design-system classes of MealCard,
// ListItem, ProgressBar, Composer, ChatBubble and ConfirmCard. Fictitious names and data (RN-LND-INICIO-011).

import type { ProgressSample } from '../../../domain/home.ts';
import { Icon } from './icons.tsx';

const avatar = (tone: number) => `mfp-avatar mfp-avatar--tone-${tone}`;

export interface MealSampleProps {
  readonly time: string;
  readonly name: string;
  readonly kcal: string;
  readonly macros: readonly [protein: number, carbs: number, fat: number];
  readonly legend?: readonly string[];
  readonly servings: readonly (readonly [string, number, string])[];
}

export function MealSample({ time, name, kcal, macros, legend, servings }: MealSampleProps) {
  const segments = ['proteina', 'carboidrato', 'gordura'] as const;
  return (
    <article className="mfp-card mfp-meal-card">
      <div>
        <p className="mfp-meal-card__time">{time}</p>
        <p className="mfp-meal-card__name">{name}</p>
        <p className="mfp-meal-card__kcal">{kcal}</p>
      </div>
      <span className="mfp-icon-button mfp-meal-card__action">
        <Icon name="more" />
      </span>
      <div className="mfp-macro-bar">
        {segments.map((segment, index) => (
          <span key={segment} className={`mfp-macro-bar__seg mfp-macro-bar__seg--${segment}`} style={{ ['--mfp-macro-value' as string]: `${macros[index]}%` }} />
        ))}
      </div>
      {legend ? (
        <ul className="mfp-macro-legend">
          {legend.map((label, index) => (
            <li key={label} className={`mfp-macro-legend__item mfp-macro-legend__item--${segments[index]}`}>
              {label}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mfp-meal-card__servings">
        {servings.map(([initial, tone, label]) => (
          <span key={label} className="mfp-meal-card__serving">
            <span className={avatar(tone)}>{initial}</span>
            {label}
          </span>
        ))}
      </div>
    </article>
  );
}

export function ProgressSamples({ bars }: { readonly bars: readonly ProgressSample[] }) {
  return (
    <div className="mfp-card">
      {bars.map((bar) => (
        <div key={bar.label} className="lp-sample-progress">
          <span className="mfp-text-label">{bar.label}</span>
          <div className="mfp-progress mfp-progress--saude" style={{ ['--mfp-progress-value' as string]: `${bar.percent}%` }}>
            <div className="mfp-progress__fill" />
          </div>
          <p className="mfp-progress-label">
            <span>{bar.left}</span>
            <span>{bar.right}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

export function ComposerSample({ chips, placeholder }: { readonly chips: readonly string[]; readonly placeholder: string }) {
  return (
    <div className="mfp-composer mfp-composer--entry">
      <div className="mfp-composer__suggestions">
        {chips.map((chip) => (
          <span key={chip} className="mfp-chip mfp-chip--suggestion">
            {chip}
          </span>
        ))}
      </div>
      <div className="mfp-composer__bar">
        <span className="mfp-composer__spark">
          <Icon name="spark" size={20} />
        </span>
        <span className="mfp-composer__placeholder">{placeholder}</span>
        <span className="mfp-icon-button mfp-icon-button--filled">
          <Icon name="send" size={20} />
        </span>
      </div>
    </div>
  );
}

/** "Coming soon", beside a heading. */
export const SoonBadge = ({ label }: { readonly label: string }) => <span className="mfp-badge mfp-badge--info lp-soonbadge">{label}</span>;

export { avatar };
