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
export const SwapIcon = icon('M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7');
export const CopyIcon = icon('M8 8h11v12H8zM5 16V4h11');
export const ClearIcon = icon('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3');
export const CalendarIcon = icon('M5 5h14v15H5zM5 10h14M9 3v4M15 3v4');
export const SearchIcon = icon('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4');

/** Banner glyphs of the prototype: the warning triangle and the clock of the past week. */
export const WARNING_PATH = 'M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z';
export const CLOCK_PATH = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2';
