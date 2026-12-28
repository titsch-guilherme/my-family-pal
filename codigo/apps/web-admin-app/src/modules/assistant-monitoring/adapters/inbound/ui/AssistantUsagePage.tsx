import { useRef, type KeyboardEvent } from 'react';
import { Outlet, useLocation, useNavigate, useResolvedPath } from 'react-router';
import './assistant-usage.css';
import { monthName } from './format.ts';
import { t } from './texts.ts';
import { useMonthUsage } from './use-assistant-usage.ts';

const PANEL = 'assistant-usage-panel';

/** RF-BKO-USOIA: what the assistant costs, and the cap and limits that hold it. Each tab is a route. */
export function AssistantUsagePage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const base = useResolvedPath('/assistant-monitoring').pathname;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const usage = useMonthUsage({ enabled: false });
  const tabs = [
    { path: base, label: t.opsUsage.tabMonth },
    { path: `${base}/limits`, label: t.opsUsage.tabCaps },
    { path: `${base}/exceptions`, label: t.opsUsage.tabFamilies },
    { path: `${base}/mcp`, label: t.opsUsage.tabMcp },
    { path: `${base}/pauses`, label: t.opsUsage.tabPauses },
  ];
  const current = Math.max(0, tabs.findLastIndex(({ path }) => `${pathname}/`.startsWith(`${path}/`)));

  const onKeyDown = (event: KeyboardEvent) => {
    const to = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = (to + tabs.length) % tabs.length;
    buttons.current[next]?.focus();
    void navigate(tabs[next]!.path);
  };

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="mfp-top-bar__overline">{t.opsUsage.overline(monthName(usage.data?.pages[0]?.month ?? new Date()))}</p>
          <h1 className="mfp-text-h1">{t.ops.assistantUsage}</h1>
        </div>
      </header>
      <div className="mfp-tabs" role="tablist" aria-label={t.ops.assistantUsage} onKeyDown={onKeyDown}>
        {tabs.map(({ path, label }, index) => (
          <button
            key={path}
            ref={(button) => {
              buttons.current[index] = button;
            }}
            type="button"
            className="mfp-tabs__tab"
            role="tab"
            id={`${PANEL}-tab-${index}`}
            aria-selected={index === current}
            aria-controls={PANEL}
            tabIndex={index === current ? 0 : -1}
            onClick={() => void navigate(path)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="admin-usage" id={PANEL} role="tabpanel" aria-labelledby={`${PANEL}-tab-${current}`}>
        <Outlet />
      </div>
    </>
  );
}
