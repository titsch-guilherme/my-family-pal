// Controls that more than one form of the module uses.

import { Avatar, Chip, IconButton, Sheet } from '@mfp/ui';
import { useId, useState, type ReactNode } from 'react';
import type { BoardContext } from '../../../domain/board.ts';
import { toggled } from '../../../domain/filter.ts';
import { Glyph, ICON, ICON_CHOICES } from './icons.tsx';
import { t } from './texts.ts';
import { toneOf } from './view.ts';

export const FieldError = ({ children }: { readonly children: ReactNode }) => (
  <p className="mfp-field__error tk-error" role="alert">
    <Glyph d={ICON.info} />
    <span>{children}</span>
  </p>
);

interface StepperProps {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly less: string;
  readonly more: string;
  readonly help?: string;
  readonly onChange: (value: number) => void;
}

export function Stepper({ label, value, min, max, less, more, help, onChange }: StepperProps) {
  return (
    <div className="mfp-field" role="group" aria-label={label}>
      <span className="mfp-field__label">{label}</span>
      <div className="tk-stepper">
        <IconButton variant="outline" type="button" label={less} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Glyph d={ICON.minus} />
        </IconButton>
        <span className="tk-stepper__value" aria-live="polite">
          {value}
        </span>
        <IconButton variant="outline" type="button" label={more} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <Glyph d={ICON.plus} />
        </IconButton>
      </div>
      {help ? <p className="mfp-field__help">{help}</p> : null}
    </div>
  );
}

export function IconPicker({ icon, glyphOf, onChange }: { readonly icon: string | null; readonly glyphOf: (id: string | null) => string; readonly onChange: (icon: string | null) => void }) {
  const [choosing, setChoosing] = useState(false);
  return (
    <>
      <button type="button" className="tk-iconpick" aria-label={t.taskForm.chooseIcon} onClick={() => setChoosing(true)}>
        <Glyph d={glyphOf(icon)} />
      </button>
      <Sheet open={choosing} unsaved={false} title={t.taskForm.chooseIcon} closeLabel={t.common.close} onClose={() => setChoosing(false)}>
        <div className="tk-icons" role="group" aria-label={t.taskForm.icons}>
          {ICON_CHOICES.map(([id, label]) => (
            <button
              key={label()}
              type="button"
              className="tk-iconpick"
              aria-pressed={icon === id}
              aria-label={label()}
              onClick={() => {
                onChange(id);
                setChoosing(false);
              }}
            >
              <Glyph d={glyphOf(id)} />
            </button>
          ))}
        </div>
      </Sheet>
    </>
  );
}

interface MemberChipsProps {
  readonly context: BoardContext;
  readonly label: string;
  readonly chosen: ReadonlyArray<string>;
  readonly error?: string | undefined;
  readonly onChange: (memberIds: ReadonlyArray<string>) => void;
}

/** Any number of members of the family. */
export const MemberChips = ({ context, label, chosen, error, onChange }: MemberChipsProps) => (
  <div className="tk-who-chips">
    <div className="tk-chips tk-chips--members" role="group" aria-label={label}>
      {context.members.map(({ memberId, displayName }) => (
        <Chip key={memberId} selected={chosen.includes(memberId)} icon={<Avatar size="sm" name={displayName} tone={toneOf(context, memberId)} />} onClick={() => onChange(toggled(chosen, memberId))}>
          {memberId === context.memberId ? t.nutrition.you : displayName}
        </Chip>
      ))}
    </div>
    {error ? <FieldError>{error}</FieldError> : null}
  </div>
);

export function LongText({ label, value, max, placeholder, onChange }: { readonly label: string; readonly value: string; readonly max: number; readonly placeholder?: string; readonly onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className="mfp-field">
      <label className="mfp-field__label" htmlFor={id}>
        {label}
        <span className="mfp-field__optional"> {t.common.optional}</span>
      </label>
      <textarea className="mfp-field__input" id={id} rows={2} maxLength={max} placeholder={placeholder} aria-describedby={`${id}-count`} value={value} onChange={(e) => onChange(e.target.value)} />
      <p className="mfp-field__help" id={`${id}-count`}>
        {t.taskForm.charCount(value.length, max)}
      </p>
    </div>
  );
}
