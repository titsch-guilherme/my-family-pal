// Line icons of the food screens (24x24, currentColor; same paths as the approved prototype Alimentos).

const icon = (d: string) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };

export const BackIcon = icon('M15 6l-6 6 6 6');
export const MoreIcon = icon('M5 12h.01M12 12h.01M19 12h.01');
export const CartIcon = icon('M3 4h2.2l2.3 11h10.2l2-8H6.2M9 20h.01M17 20h.01');
export const SearchIcon = icon('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4');
export const EditIcon = icon('M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4');
export const MeasureIcon = icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2');
export const LeafIcon = icon('M5 19c8 0 14-6 14-14-8 0-14 6-14 14zM5 19l7-7');
export const TargetIcon = icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01');
export const TrashIcon = icon('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3');
export const BoltIcon = icon('M13 3L5 14h6l-1 7 8-11h-6z');
export const PlusIcon = icon('M12 5v14M5 12h14');
export const CopyIcon = icon('M8 8h11v12H8zM5 16V4h11');
export const RestoreIcon = icon('M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7');

/** Triangle of the restriction warnings (Banner `warning` with the allergen), as in Alimentos, AdicionarAlimento and Receitas. */
export const WARNING_PATH = 'M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z';

/** Barcode of "Código de barras" and of a code that was not found. */
export const BarcodeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8" />
  </svg>
);
