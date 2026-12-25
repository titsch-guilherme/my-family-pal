import { useEffect, useState } from 'react';

/** Whether the time to decide on a card is over, turning by itself while the card is on the screen. */
export function useExpired(expiresAt: string | undefined): boolean {
  const left = () => (expiresAt ? Date.parse(expiresAt) - Date.now() : 0);
  const [expired, setExpired] = useState(() => left() <= 0);
  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), Math.max(left(), 0));
    return () => clearTimeout(timer);
  }, [expiresAt]);
  return expired;
}
