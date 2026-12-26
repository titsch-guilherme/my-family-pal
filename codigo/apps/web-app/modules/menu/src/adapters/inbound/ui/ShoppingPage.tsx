// The family's shopping list (prototype ListaDeCompras): what to buy, written or from the approved menus, and what was
// bought, collapsed at the end. Any member with an account changes it (RN-ALI-COMPRAS-013); offline it is read only.
// RF-ALI-COMPRAS-001 to -007.

import { Banner, BannerIcon, Button, EmptyState, IconButton, ListItem, PullToRefresh, Screen, Sheet, Skeleton, SkeletonShape, formatDataTime, isWaitingForNetwork, useDelayedFlag, useOnlineStatus, useSnackbar } from '@mfp/ui';
import { routes, subscribeMemberPreferences } from '@mfp/web-navigation';
import { useShoppingListBack } from '@mfp/web-navigation/react';
import { useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useMenuGateway, useNow } from '../../../di/menu-dependencies.tsx';
import { MAX_TEXT, MAX_TO_BUY, itemName, withAdded, withChecked, withMoved, withText, without, type ShoppingItem } from '../../../domain/shopping.ts';
import { shoppingAmount } from './format.ts';
import { CartIcon, DownIcon, GripIcon, MoveDownIcon, MoveUpIcon, PlusIcon, RemoveIcon, WARNING_PATH } from './icons.tsx';
import { MenuBar } from './MenuBar.tsx';
import { unitsChoice } from './menu-view.tsx';
import { t } from './texts.ts';
import { useListDrag } from './use-list-drag.ts';
import { useMenuContext } from './use-menu.ts';
import { useShoppingChange, useShoppingList } from './use-shopping.ts';

const SKELETON_WIDTHS = ['46%', '34%', '58%', '40%', '52%', '30%'];
/** Ids of the items added here and not answered yet. */
const LOCAL_ID = 'local-';

export function ShoppingPage() {
  useSyncExternalStore(subscribeMemberPreferences, unitsChoice, unitsChoice);
  const gateway = useMenuGateway();
  const now = useNow();
  const back = useShoppingListBack();
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  const context = useMenuContext();
  const shopping = useShoppingList(context.data);
  const familyId = context.data?.familyId ?? '';
  const change = useShoppingChange(familyId);
  /** Local id → the id the service gave, for the changes made before its answer. */
  const ids = useRef(new Map<string, string>());
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [moving, setMoving] = useState<ShoppingItem | null>(null);
  const paused = isWaitingForNetwork(context) || isWaitingForNetwork(shopping);
  const loading = !paused && (context.isPending || (shopping.isPending && !!context.data));
  const skeleton = useDelayedFlag(loading);
  const list = shopping.data;
  const toBuy = list?.toBuy ?? [];

  const id = (itemId: string) => ids.current.get(itemId) ?? itemId;
  const full = () => snackbar({ text: t.shopping.full, tone: 'error' });
  const add = (text: string) => {
    if (toBuy.length >= MAX_TO_BUY) return full();
    const itemId = `${LOCAL_ID}${crypto.randomUUID()}`;
    void change(
      (l) => withAdded(l, [{ itemId, kind: 'written', text }]),
      async () => {
        const [created] = await gateway.addShoppingItems(familyId, [text]);
        if (created) ids.current.set(itemId, created);
      },
    );
  };
  const edit = (itemId: string, text: string) => void change((l) => withText(l, itemId, text), () => gateway.updateShoppingItem(familyId, id(itemId), { text }));
  const check = (itemId: string, checked: boolean) =>
    void change((l) => withChecked(l, itemId, checked, now().toISOString()), () => gateway.setShoppingItemsChecked(familyId, [id(itemId)], checked));
  const move = (itemId: string, beforeItemId: string | null) =>
    void change((l) => withMoved(l, itemId, beforeItemId), () => gateway.updateShoppingItem(familyId, id(itemId), { beforeItemId: beforeItemId === null ? null : id(beforeItemId) }));
  /** "Desfazer": the service puts each item back in its place (RF-ALI-COMPRAS-004 C05, -007). */
  const undo = (itemIds: ReadonlyArray<string>) => ({ label: t.nutrition.undo, onAction: () => void change((l) => l, () => gateway.restoreShoppingItems(familyId, itemIds)) });
  const remove = async (item: ShoppingItem) => {
    setEditing(null);
    const done = await change((l) => without(l, item.itemId), () => gateway.removeShoppingItem(familyId, id(item.itemId)).then(() => true));
    if (done) snackbar({ text: t.shopping.removed(itemName(item)), action: undo([id(item.itemId)]) });
  };
  const clear = async () => {
    const cleared = await change((l) => ({ ...l, checked: [] }), () => gateway.clearCheckedShoppingItems(familyId));
    if (cleared?.length) snackbar({ text: cleared.length === 1 ? t.shopping.clearedOne : t.shopping.clearedMany(String(cleared.length)), action: undo(cleared) });
  };

  const drag = useListDrag(toBuy.map((i) => i.itemId), move);

  const screen = (body: ReactNode) => (
    <Screen centered gap={4} className="mfp-pane--floating mfp-shopping-page" topBar={<MenuBar title={t.shopping.title} back={back} />}>
      {body}
    </Screen>
  );
  if (loading) return screen(skeleton ? <LoadingRows /> : null);
  if (!list) {
    return screen(
      <EmptyState
        role="alert"
        tone="danger"
        title={paused ? t.common.network : t.common.loadError}
        actions={paused ? undefined : <Button variant="outline" onClick={() => void (context.data ? shopping.refetch() : context.refetch())}>{t.common.retry}</Button>}
      />,
    );
  }

  /** The same key before and after the service's id arrives, so an item opened right after it was added stays open. */
  const localIds = new Map([...ids.current].map(([local, given]) => [given, local]));
  const keyOf = (item: ShoppingItem) => localIds.get(item.itemId) ?? item.itemId;
  /** An item can leave the list while its field is open: the service refused it, or someone else removed it. */
  const editingRow = toBuy.some((item) => keyOf(item) === editing);
  const row = (item: ShoppingItem) => (
    <ItemRow
      key={keyOf(item)}
      item={item}
      disabled={!online}
      onCheck={(checked) => check(item.itemId, checked)}
      {...(item.checkedAt ? {} : { grip: { ...drag.grip(item.itemId), onClick: () => drag.wasDragged() || setMoving(item) }, onEdit: () => setEditing(keyOf(item)) })}
      row={drag.row(item.itemId)}
    >
      {editing === keyOf(item) && online ? (
        <TextField
          label={t.shopping.item}
          initial={itemName(item)}
          onSave={(text) => {
            setEditing(null);
            if (text && text !== itemName(item)) edit(item.itemId, text);
          }}
          onRemove={() => void remove(item)}
        />
      ) : null}
    </ItemRow>
  );
  /** Where an item is now: one added here may have got the service's id while its move actions were open. */
  const placeOf = (item: ShoppingItem) => toBuy.findIndex((i) => i.itemId === item.itemId || i.itemId === id(item.itemId));
  const moveBy = (item: ShoppingItem, by: -1 | 1) => {
    setMoving(null);
    const at = placeOf(item);
    if (at < 0) return;
    move(toBuy[at]!.itemId, toBuy[by === -1 ? at - 1 : at + 2]?.itemId ?? null);
  };
  const place = moving ? placeOf(moving) : -1;
  const empty = toBuy.length === 0 && list.checked.length === 0 && !adding;

  return screen(
    <>
      {online ? null : (
        <Banner tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />}>
          {t.shopping.offline(formatDataTime(shopping.dataUpdatedAt))}
        </Banner>
      )}
      {empty ? (
        <EmptyState
          tone="alimentacao"
          illustration={<CartIcon />}
          title={t.shopping.emptyTitle}
          body={t.shopping.emptyBody}
          actions={
            <>
              <Button disabled={!online} onClick={() => setAdding(true)}>
                {t.shopping.add}
              </Button>
              <Link className="mfp-button mfp-button--outline" to={routes.menu.root()}>
                {t.shopping.viewMenu}
              </Link>
            </>
          }
        />
      ) : (
        <PullToRefresh onRefresh={() => void shopping.refetch()} refreshing={shopping.isRefetching} label={t.shopping.loading} disabled={!online || adding || editingRow || drag.dragging}>
          <div>
            <ul className="mfp-shopping" aria-label={t.shopping.toBuy}>
              {toBuy.map(row)}
              {adding && online ? (
                <li className="mfp-shopping__item">
                  <span className="mfp-shopping__grip" />
                  <span className="mfp-checkbox mfp-shopping__check" aria-hidden="true">
                    <span className="mfp-checkbox__box" />
                  </span>
                  <TextField
                    label={t.shopping.newItem}
                    placeholder={t.shopping.newItemPlaceholder}
                    initial=""
                    keepOpen
                    onSave={(text, closing) => {
                      if (text) add(text);
                      if (!text || closing) setAdding(false);
                    }}
                  />
                </li>
              ) : null}
            </ul>
            {online && !adding ? (
              <button type="button" className="mfp-shopping__add" onClick={() => (toBuy.length >= MAX_TO_BUY ? full() : setAdding(true))}>
                <PlusIcon />
                {t.shopping.add}
              </button>
            ) : null}
            {list.checked.length > 0 ? (
              <div className="mfp-accordion mfp-shopping-done">
                <details className="mfp-accordion__item">
                  <summary className="mfp-accordion__summary">
                    <span>{list.checked.length === 1 ? t.shopping.checkedOne : t.shopping.checkedMany(String(list.checked.length))}</span>
                    <span className="mfp-accordion__icon">
                      <DownIcon />
                    </span>
                  </summary>
                  <ul className="mfp-shopping" aria-label={t.shopping.checked}>
                    {list.checked.map(row)}
                  </ul>
                  <Button variant="text" disabled={!online} onClick={() => void clear()}>
                    {t.shopping.clear}
                  </Button>
                </details>
              </div>
            ) : null}
          </div>
        </PullToRefresh>
      )}
      <Sheet open={moving !== null} title={moving ? t.shopping.move(itemName(moving)) : ''} onClose={() => setMoving(null)} closeLabel={t.common.close}>
        <ul className="mfp-list">
          <li>
            <ListItem as="button" leading={<MoveUpIcon />} title={t.shopping.moveUp} disabled={place <= 0} onClick={() => moving && moveBy(moving, -1)} />
          </li>
          <li>
            <ListItem as="button" leading={<MoveDownIcon />} title={t.shopping.moveDown} disabled={place < 0 || place === toBuy.length - 1} onClick={() => moving && moveBy(moving, 1)} />
          </li>
        </ul>
      </Sheet>
    </>,
  );
}

function LoadingRows() {
  return (
    <Skeleton label={t.shopping.loading} className="mfp-shopping-skeleton">
      {SKELETON_WIDTHS.map((width) => (
        <div key={width} className="mfp-shopping-skeleton__row">
          <SkeletonShape kind="block" className="mfp-shopping-skeleton__box" />
          <SkeletonShape kind="text" style={{ width }} />
        </div>
      ))}
    </Skeleton>
  );
}

/** One line: the grip (only of what is to buy), the box and the text, or the field while it is edited (`children`). */
function ItemRow(props: {
  readonly item: ShoppingItem;
  readonly disabled: boolean;
  readonly onCheck: (checked: boolean) => void;
  readonly onEdit?: () => void;
  readonly grip?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  readonly row: React.LiHTMLAttributes<HTMLLIElement> & { readonly 'data-lifted'?: boolean };
  readonly children?: ReactNode;
}) {
  const { item, disabled } = props;
  const name = itemName(item);
  const amount = item.kind === 'menu' ? <span className="mfp-shopping__amount">{shoppingAmount(item.amount)}</span> : null;
  return (
    <li className="mfp-shopping__item" {...props.row}>
      {props.grip && !disabled ? (
        <IconButton label={t.shopping.move(name)} className="mfp-shopping__grip" {...props.grip}>
          <GripIcon />
        </IconButton>
      ) : (
        <span className="mfp-shopping__grip" />
      )}
      <label className="mfp-checkbox mfp-shopping__check">
        <input className="mfp-checkbox__input" type="checkbox" aria-label={name} checked={!!item.checkedAt} disabled={disabled} onChange={(e) => props.onCheck(e.target.checked)} />
        <span className="mfp-checkbox__box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      </label>
      {props.children ??
        (props.onEdit ? (
          <button type="button" className="mfp-shopping__text" disabled={disabled} onClick={props.onEdit}>
            <span className="mfp-shopping__name">{name}</span>
            {amount}
          </button>
        ) : (
          <span className="mfp-shopping__text">
            <span className="mfp-shopping__name">{name}</span>
            {amount}
          </span>
        ))}
    </li>
  );
}

/**
 * The field of an item, new or edited: Enter or leaving it saves (RN-ALI-COMPRAS-002), Escape leaves it as it was.
 * `keepOpen`: after Enter it stays, empty, for the next item (RF-ALI-COMPRAS-004 C01).
 */
function TextField(props: {
  readonly label: string;
  readonly initial: string;
  readonly placeholder?: string;
  readonly keepOpen?: boolean;
  /** The trimmed text; `closing` when the field was left. */
  readonly onSave: (text: string, closing: boolean) => void;
  readonly onRemove?: () => void;
}) {
  const [text, setText] = useState(props.initial);
  const closed = useRef(false);
  const save = (value: string, closing: boolean) => {
    if (closed.current) return;
    const trimmed = value.trim();
    closed.current = closing || !props.keepOpen || !trimmed;
    if (!closed.current) setText('');
    props.onSave(trimmed, closing);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') save(text, false);
    else if (e.key === 'Escape') save(props.initial, true);
  };
  const onBlur = (e: FocusEvent<HTMLSpanElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) save(text, true);
  };
  return (
    <span className="mfp-shopping__field" onBlur={onBlur}>
      <input
        className="mfp-field__input"
        type="text"
        aria-label={props.label}
        placeholder={props.placeholder}
        value={text}
        maxLength={MAX_TEXT}
        enterKeyHint="done"
        autoComplete="off"
        autoFocus
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
      />
      {props.onRemove ? (
        // The field keeps the focus until the click, so leaving it does not save before the removal.
        <IconButton label={t.shopping.remove} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={props.onRemove}>
          <RemoveIcon />
        </IconButton>
      ) : null}
    </span>
  );
}
