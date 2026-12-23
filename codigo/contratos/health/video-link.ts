// The family's exercise video (RN-SAU-EXERCICIO-009): which links are accepted and the one form kept. servico-saude
// refuses by it and the web app checks by it before sending, so both say the same thing about the same link.

/** As the person pastes it. */
export const VIDEO_LINK_MAX_LENGTH = 200;

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS: ReadonlySet<string> = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const SHORT_HOSTS: ReadonlySet<string> = new Set(['youtu.be', 'www.youtu.be', 'm.youtu.be']);

const videoIdOf = (url: URL): string | null => {
  const [first, second, ...rest] = url.pathname.split('/').filter(Boolean);
  if (SHORT_HOSTS.has(url.hostname)) return first !== undefined && second === undefined ? first : null;
  if (!YOUTUBE_HOSTS.has(url.hostname)) return null;
  if (first === 'watch' && second === undefined) return url.searchParams.get('v');
  return first === 'shorts' && second !== undefined && rest.length === 0 ? second : null;
};

/**
 * `https://youtu.be/<id>` of an accepted link (`youtube.com/watch?v=`, `youtube.com/shorts/` or `youtu.be/`, with or
 * without `www.` and `m.`, in https), or `null`. The other parameters are dropped: they carry who shared the link.
 */
export const normalizeVideoLink = (text: string): string | null => {
  const link = text.trim();
  if (link.length > VIDEO_LINK_MAX_LENGTH || !URL.canParse(link)) return null;
  const url = new URL(link);
  if (url.protocol !== 'https:' || url.port !== '' || url.username !== '' || url.password !== '') return null;
  const id = videoIdOf(url);
  return id !== null && VIDEO_ID.test(id) ? `https://youtu.be/${id}` : null;
};
