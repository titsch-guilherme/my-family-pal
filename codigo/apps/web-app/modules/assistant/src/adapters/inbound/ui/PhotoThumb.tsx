import { useEffect, useState } from 'react';

/** The photo is only in this page: its address goes away with the picture. Decorative: the text beside it says what it is. */
export function PhotoThumb({ photo, className }: { readonly photo: Blob; readonly className: string }) {
  const [address, setAddress] = useState<string>();
  useEffect(() => {
    const url = URL.createObjectURL(photo);
    setAddress(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  return <span className={className}>{address ? <img src={address} alt="" /> : null}</span>;
}
