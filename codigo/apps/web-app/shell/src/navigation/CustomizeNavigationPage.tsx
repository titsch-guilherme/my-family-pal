// Customize navigation (RF-APP-NAV-010, RN-APP-NAV-013): the member reorders the destinations by dragging (or with the
// "Mover para cima/baixo" buttons, an alternative without dragging), Home stays fixed first and "Restaurar padrão"
// goes back to the factory order, with confirmation. With more than five, the destinations past the fourth go in "Mais".
// The same screen chooses the Home shortcuts (RF-INI-ATALHO-002, up to four, in the order checked); "Restaurar padrão"
// also puts the shortcuts back to the default (RN-INI-ATALHO-003). Approved prototype: NavegacaoPrincipal (personalizar*).

import { ActionDock, Button, Checkbox, Dialog, IconButton, iconButtonClass, ListItem, ListItemIcon, Screen, TopBar, useSnackbar } from '@mfp/ui';
import {
  arrangeDestinations,
  DEFAULT_ORDER,
  FIXED_FIRST,
  isDefaultOrder,
  MAX_HOME_SHORTCUTS,
  moveDestination,
  placeDestination,
  resolveShortcuts,
  routes,
  shortcutOptions,
  toggleShortcut,
  type DestinationId,
} from '@mfp/web-navigation';
import { useEffect, useState, type DragEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { NavGlyph } from '../layout/NavGlyph.tsx';
import { t } from '../texts.ts';
import { destinationLabel, sectionLabel } from './labels.ts';
import { useNavigationOrder } from './navigation-context.tsx';

const Arrow = ({ up }: { readonly up: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={up ? 'M12 19V5M5 12l7-7 7 7' : 'M12 5v14M19 12l-7 7-7-7'} />
  </svg>
);

const Grip = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />
  </svg>
);

const Back = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

export function CustomizeNavigationPage() {
  const { destinations, order, save, chosenShortcuts, shortcuts, saveShortcuts, restoreDefault } = useNavigationOrder();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [draft, setDraft] = useState<readonly DestinationId[]>(order);
  const [dragging, setDragging] = useState<DestinationId | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => setDraft(order), [order]);

  // Shortcuts: the ones shown today are the starting point (default included); saved only if the member changed them.
  const shownIds = shortcuts.map((s) => s.id).join();
  const [picked, setPicked] = useState<readonly string[]>(() => shortcuts.map((s) => s.id));
  useEffect(() => setPicked(shownIds ? shownIds.split(',') : []), [shownIds]);
  const shortcutsChanged = picked.join() !== shownIds;

  const { bar, more } = arrangeDestinations(draft);
  const available = DEFAULT_ORDER.filter((id) => draft.includes(id));
  const icon = (id: DestinationId) => destinations.find((d) => d.id === id);

  const move = (id: DestinationId, next: readonly DestinationId[]) => {
    setDraft(next);
    setAnnouncement(t.navigation.moved(destinationLabel(id), String(next.indexOf(id) + 1)));
  };

  const onDrop = (target: DestinationId) => (event: DragEvent) => {
    event.preventDefault();
    if (dragging && dragging !== target) move(dragging, placeDestination(draft, dragging, draft.indexOf(target)));
    setDragging(null);
  };

  const onSave = () => {
    if (draft.join() !== order.join()) save(draft);
    if (shortcutsChanged) saveShortcuts(picked);
    snackbar({ text: t.navigation.saved, message: 'navigation-order' });
    void navigate(-1);
  };

  const row = (id: DestinationId) => {
    const fixed = id === FIXED_FIRST;
    const index = draft.indexOf(id);
    const d = icon(id);
    const name = destinationLabel(id);
    return (
      <li
        key={id}
        draggable={!fixed}
        onDragStart={fixed ? undefined : () => setDragging(id)}
        onDragEnd={() => setDragging(null)}
        onDragOver={(event) => {
          if (dragging && id !== FIXED_FIRST) event.preventDefault();
        }}
        onDrop={onDrop(id)}
        style={dragging === id ? { opacity: 0.5 } : undefined}
      >
        <ListItem
          title={name}
          meta={fixed ? t.navigation.fixed : undefined}
          leading={
            d ? (
              <ListItemIcon module={d.accent}>
                <NavGlyph icon={d.icon} />
              </ListItemIcon>
            ) : undefined
          }
          trailing={
            fixed ? undefined : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--mfp-space-1)' }}>
                <IconButton label={t.navigation.moveUp(name)} disabled={index <= 1} onClick={() => move(id, moveDestination(draft, id, -1))}>
                  <Arrow up />
                </IconButton>
                <IconButton label={t.navigation.moveDown(name)} disabled={index >= draft.length - 1} onClick={() => move(id, moveDestination(draft, id, 1))}>
                  <Arrow up={false} />
                </IconButton>
                <span className={iconButtonClass()} aria-hidden="true" title={t.navigation.dragHandle(name)} style={{ cursor: 'grab' }}>
                  <Grip />
                </span>
              </span>
            )
          }
        />
      </li>
    );
  };

  return (
    <Screen
      topBar={
        <TopBar
          title={t.navigation.customize}
          navigation={
            <Link to={routes.family.root()} onClick={(e) => { e.preventDefault(); void navigate(-1); }} className={iconButtonClass('outline')} aria-label={t.common.back}>
              <Back />
            </Link>
          }
        />
      }
      dock={
        <ActionDock>
          <Button size="lg" onClick={onSave} disabled={draft.join() === order.join() && !shortcutsChanged}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
      overlays={
        <Dialog
          open={confirming}
          title={t.navigation.restoreTitle}
          body={t.navigation.restoreBody}
          onClose={() => setConfirming(false)}
          actions={
            <>
              <Button variant="text" onClick={() => setConfirming(false)}>
                {t.common.cancel}
              </Button>
              <Button
                onClick={() => {
                  restoreDefault();
                  // What was changed here and not saved goes too: for who never saved, nothing else tells this screen (DIV-2672).
                  setDraft(available);
                  setPicked(resolveShortcuts(null, available.map((id) => icon(id)!)).map((s) => s.id));
                  setConfirming(false);
                }}
              >
                {t.navigation.restoreConfirm}
              </Button>
            </>
          }
        />
      }
    >
      {/* The bar spans the pane; only the content is held to the form width (NavegacaoPrincipal `personalizar`). */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--mfp-space-3)', width: '100%', maxWidth: 'var(--mfp-size-form-max)', marginInline: 'auto' }}>
        <p className="mfp-text-body-sm mfp-text-secondary">{t.navigation.customizeBody}</p>
        {more.length ? <h2 className="mfp-text-overline">{t.navigation.inBar}</h2> : null}
        <ul className="mfp-list" aria-label={more.length ? t.navigation.inBar : t.navigation.customize}>
          {bar.map(row)}
        </ul>
        {more.length ? (
          <>
            <h2 className="mfp-text-overline">{t.navigation.inMore}</h2>
            <ul className="mfp-list" aria-label={t.navigation.inMore}>
              {more.map(row)}
            </ul>
          </>
        ) : null}
        <section
          aria-labelledby="home-shortcuts-title"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--mfp-space-2)', marginTop: 'var(--mfp-space-4)' }}
        >
          <h2 className="mfp-text-title" id="home-shortcuts-title">
            {t.navigation.homeShortcutsTitle}
          </h2>
          <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
            {t.navigation.homeShortcutsLimit}
          </p>
          {shortcutOptions(destinations).map((option) => {
            const checked = picked.includes(option.id);
            return (
              <Checkbox
                key={option.id}
                label={option.section ? sectionLabel(option.section) : destinationLabel(option.destination)}
                description={option.section ? destinationLabel(option.destination) : undefined}
                checked={checked}
                disabled={!checked && picked.length >= MAX_HOME_SHORTCUTS}
                onChange={() => setPicked((current) => toggleShortcut(current, option.id))}
              />
            );
          })}
        </section>
        <div>
          <Button
            variant="secondary"
            disabled={isDefaultOrder(order, available) && isDefaultOrder(draft, available) && chosenShortcuts === null && !shortcutsChanged} onClick={() => setConfirming(true)}>
            {t.navigation.restore}
          </Button>
        </div>
        <p className="mfp-visually-hidden" role="status" aria-live="polite">
          {announcement}
        </p>
      </div>
    </Screen>
  );
}
