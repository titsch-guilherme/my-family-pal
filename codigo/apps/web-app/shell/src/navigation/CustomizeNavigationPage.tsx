// Personalizar navegação (RF-APP-NAV-010, RN-APP-NAV-013): o membro reordena os destinos arrastando (ou pelos
// botões "Mover para cima/baixo", alternativa sem arrastar), o Início fica fixo em primeiro e "Restaurar padrão"
// volta à ordem de fábrica, com confirmação. Os destinos além do quarto, com mais de cinco, ficam em "Mais".
// Sem protótipo aprovado ainda: montada com TopBar, ListItem, IconButton, Button, ActionDock e Dialog aprovados.

import { ActionDock, Button, Dialog, IconButton, iconButtonClass, ListItem, ListItemIcon, Screen, TopBar, useSnackbar } from '@mfp/ui';
import { arrangeDestinations, DEFAULT_ORDER, FIXED_FIRST, isDefaultOrder, moveDestination, placeDestination, routes, type DestinationId } from '@mfp/web-navigation';
import { useEffect, useState, type DragEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { NavGlyph } from '../layout/NavGlyph.tsx';
import { t } from '../texts.ts';
import { destinationLabel } from './labels.ts';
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
  const { destinations, order, save, restoreDefault } = useNavigationOrder();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [draft, setDraft] = useState<readonly DestinationId[]>(order);
  const [dragging, setDragging] = useState<DestinationId | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => setDraft(order), [order]);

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
    save(draft);
    snackbar({ text: t.navigation.saved });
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
              <>
                <IconButton label={t.navigation.moveUp(name)} disabled={index <= 1} onClick={() => move(id, moveDestination(draft, id, -1))}>
                  <Arrow up />
                </IconButton>
                <IconButton label={t.navigation.moveDown(name)} disabled={index >= draft.length - 1} onClick={() => move(id, moveDestination(draft, id, 1))}>
                  <Arrow up={false} />
                </IconButton>
                <span className={iconButtonClass()} aria-hidden="true" title={t.navigation.dragHandle(name)} style={{ cursor: 'grab' }}>
                  <Grip />
                </span>
              </>
            )
          }
        />
      </li>
    );
  };

  return (
    <Screen
      centered
      gap={4}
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
          <Button onClick={onSave} disabled={draft.join() === order.join()}>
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
      <p className="mfp-text-body mfp-text-secondary">{t.navigation.customizeBody}</p>
      {more.length ? <h2 className="mfp-text-overline">{t.navigation.inBar}</h2> : null}
      <ul className="mfp-list mfp-list--divided" aria-label={more.length ? t.navigation.inBar : t.navigation.customize}>
        {bar.map(row)}
      </ul>
      {more.length ? (
        <>
          <h2 className="mfp-text-overline">{t.navigation.inMore}</h2>
          <ul className="mfp-list mfp-list--divided" aria-label={t.navigation.inMore}>
            {more.map(row)}
          </ul>
        </>
      ) : null}
      <div>
        <Button variant="secondary" disabled={isDefaultOrder(order, available) && isDefaultOrder(draft, available)} onClick={() => setConfirming(true)}>
          {t.navigation.restore}
        </Button>
      </div>
      <p className="mfp-visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>
    </Screen>
  );
}
