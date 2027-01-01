import { WarningIcon } from './icons.tsx';

/** The line of a dish with what to know before choosing it. */
export const DishNotice = ({ text }: { readonly text: string }) => (
  <span className="mfp-menu-notice">
    <WarningIcon />
    {text}
  </span>
);
