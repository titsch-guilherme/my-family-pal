// Frame of the screens over the calendar: back, the content and, in the form, the dock with "Salvar".

import { Screen, TopBar, iconButtonClass } from '@mfp/ui';
import type { FormEvent, ReactNode } from 'react';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';

export const FORM_ID = 'event-form';

interface ShellProps {
  readonly title: string;
  readonly onBack: () => void;
  readonly dock?: ReactNode;
  readonly children: ReactNode;
  readonly onSubmit?: () => void;
}

export function FormShell({ title, onBack, dock, children, onSubmit }: ShellProps) {
  const form = onSubmit && {
    bodyAs: 'form' as const,
    bodyProps: {
      id: FORM_ID,
      noValidate: true,
      onSubmit: (e: FormEvent<HTMLElement>) => {
        e.preventDefault();
        onSubmit();
      },
    },
  };
  return (
    <Screen
      className="cal-screen"
      centered
      gap={4}
      {...(dock ? { dock } : {})}
      topBar={
        <TopBar
          title={title}
          navigation={
            <button type="button" className={iconButtonClass('outline')} aria-label={t.common.back} onClick={onBack}>
              <Glyph d={ICON.back} />
            </button>
          }
        />
      }
      {...form}
    >
      {children}
    </Screen>
  );
}
