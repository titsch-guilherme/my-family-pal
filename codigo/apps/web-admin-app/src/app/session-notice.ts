// The sign-out leaves the page (managed login), so the reason crosses it in the tab's sessionStorage.
const KEY = 'mfp.admin.session-notice';

const attempt = <T>(use: () => T, otherwise: T): T => {
  try {
    return use();
  } catch {
    return otherwise;
  }
};

export const sessionNotice = {
  leaveIdle: () => attempt(() => sessionStorage.setItem(KEY, 'idle'), undefined),
  isIdle: () => attempt(() => sessionStorage.getItem(KEY) === 'idle', false),
  clear: () => attempt(() => sessionStorage.removeItem(KEY), undefined),
};
