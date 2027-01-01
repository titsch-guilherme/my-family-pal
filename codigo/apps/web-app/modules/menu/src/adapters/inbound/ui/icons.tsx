// Line icons of the menu screens (24x24, currentColor; same paths as the approved prototype Cardapio).

const icon = (d: string) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };

export const BackIcon = icon('M15 6l-6 6 6 6');
export const NextIcon = icon('M9 6l6 6-6 6');
export const MoreIcon = icon('M5 12h.01M12 12h.01M19 12h.01');
export const CalendarIcon = icon('M5 5h14v15H5zM5 10h14M9 3v4M15 3v4');
export const SearchIcon = icon('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4');
export const CartIcon = icon('M3 4h2.2l2.3 11h10.2l2-8H6.2M9 20h.01M17 20h.01');
export const GripIcon = icon('M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01');
export const RemoveIcon = icon('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5');
export const PlusIcon = icon('M12 5v14M5 12h14');
export const CheckIcon = icon('M5 12.5l4.5 4.5L19 7.5');
export const CloseIcon = icon('M6 6l12 12M18 6L6 18');
export const DownIcon = icon('M6 9l6 6 6-6');
export const MoveUpIcon = icon('M12 19V5M6 11l6-6 6 6');
export const MoveDownIcon = icon('M12 5v14M6 13l6 6 6-6');

/** The warning triangle beside a note of a list. */
export const WarningIcon = icon('M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z');

/** Banner glyphs of the prototype: the warning triangle and the clock of the past week. */
export const WARNING_PATH = 'M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z';
export const CLOCK_PATH = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2';
export const CopyIcon = icon('M8 8h11v12H8zM5 16V4h11');
