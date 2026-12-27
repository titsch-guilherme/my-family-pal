export const PasskeyNote = (props: { readonly className?: string; readonly children: string }) => (
  <p className={['mfp-inline-confirm__passkey', props.className].filter(Boolean).join(' ')}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="15" r="4" />
      <path d="M10.8 12.2 20 3M17 6l3 3" />
    </svg>
    {props.children}
  </p>
);
