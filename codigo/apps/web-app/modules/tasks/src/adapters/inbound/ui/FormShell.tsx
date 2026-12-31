// Frame of the screens where a task or a template is filled in: back, the form and the dock with "Salvar".

import { Screen, TopBar, iconButtonClass } from '@mfp/ui';
import type { FormEvent, ReactNode } from 'react';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';

export function FormShell({ title, onBack, dock, children, onSubmit }: { readonly title: string; readonly onBack: () => void; readonly dock?: ReactNode; readonly children: ReactNode; readonly onSubmit?: () => void }) {
  return (
    <Screen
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
      {...(onSubmit
        ? {
            bodyAs: 'form' as const,
            bodyProps: {
              id: 'task-form',
              onSubmit: (e: FormEvent<HTMLElement>) => {
                e.preventDefault();
                onSubmit();
              },
            },
          }
        : {})}
    >
      {children}
    </Screen>
  );
}
