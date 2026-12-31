import { Banner } from '@mfp/ui';
import { useEffect, useRef, type ReactNode } from 'react';

/** The refusal of a save, brought into view: the button is at the bottom, and the notice opens the form (DIV-1163). */
export function SaveError({ children }: { readonly children: ReactNode }) {
  const notice = useRef<HTMLDivElement>(null);
  useEffect(() => notice.current?.scrollIntoView?.({ block: 'center' }), []);
  return (
    <div ref={notice}>
      <Banner tone="danger" role="alert">
        {children}
      </Banner>
    </div>
  );
}
