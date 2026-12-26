// A screen of one member's data that does not let choose whose it is. When that person cannot be opened anymore (they
// left the family with the form open, for one), it closes: what is typed in it would be saved to the user (DIV-2148).

import { Fragment, type ReactNode } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router';
import { useDiaryParams } from './use-diary.ts';

/** `back`: the screen with the member selector it closes to. The address keeps who it asked for, as there. */
export function MemberScreen({ back, children }: { readonly back: string; readonly children: ReactNode }) {
  const { gone } = useDiaryParams();
  const { search } = useLocation();
  const [params] = useSearchParams();
  if (gone) return <Navigate to={`${back}${search}`} replace />;
  // Another person in the same address (the browser's back) starts a new form, never the one typed for the last person.
  return <Fragment key={params.get('member') ?? ''}>{children}</Fragment>;
}
