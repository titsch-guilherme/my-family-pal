import { Button, EmptyState, useSnackbar } from '@mfp/ui';
import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { ConfirmDialog, dateTimeText, momentText, useAddPasskey, usePasskeys, useRemovePasskey, type Passkey } from '../modules/operator-access/index.ts';
import { t } from './texts.ts';

/** Query parameter that brings back, from the page that registers a passkey, how many there were. */
const BEFORE_PARAM = 'passkeys';

/** RF-BKO-ACESSO-008: who lost a passkey registers the new one and then removes the old one. The last one stays. */
export function PasskeysSection() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const passkeys = usePasskeys();
  const add = useAddPasskey();
  const notify = useSnackbar();
  const [asked, setAsked] = useState<Passkey | null>(null);
  const failed = () => notify({ text: t.ops.actionFailed, tone: 'error', duration: 0 });
  const remove = useRemovePasskey({ returnTo: pathname, onResumed: () => notify({ text: t.opsAccount.passkeyRemoved }), onResumeFailed: failed });

  const own = passkeys.data;
  const before = params.get(BEFORE_PARAM);
  useEffect(() => {
    if (before === null || !own) return;
    setParams({}, { replace: true });
    // Whoever gave up in the managed login comes back with as many as before.
    if (own.length > Number(before)) notify({ text: t.opsAccount.passkeyAdded });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the arrival from the managed login matters
  }, [before, own]);

  const ask = (passkey: Passkey) => {
    remove.reset();
    setAsked(passkey);
  };
  const confirm = (passkey: Passkey) =>
    remove.mutate(passkey, {
      onSuccess: (made) => {
        if (!made) return;
        setAsked(null);
        notify({ text: t.opsAccount.passkeyRemoved });
      },
    });
  const now = new Date();

  return (
    <section className="admin-account admin-account--next" aria-labelledby="account-passkeys">
      <div className="admin-account__head">
        <h2 className="mfp-text-h2" id="account-passkeys">
          {t.opsAccount.passkeys}
        </h2>
        <Button variant="outline" disabled={!own} busy={add.isPending} onClick={() => add.mutate(`${pathname}?${BEFORE_PARAM}=${own?.length ?? 0}`, { onError: failed })}>
          {t.opsAccount.addPasskey}
        </Button>
      </div>
      {own ? (
        <div className="mfp-data-table__wrap">
          <table className="mfp-data-table">
            <caption>{t.opsAccount.passkeysCaption}</caption>
            <thead>
              <tr>
                <th scope="col">{t.opsAccount.passkeyName}</th>
                <th scope="col">{t.opsAccount.passkeyCreated}</th>
                <th scope="col">
                  <span className="mfp-visually-hidden">{t.opsTeam.actions}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {own.map((passkey) => (
                <tr key={passkey.id}>
                  <td>{passkey.name}</td>
                  <td>{momentText(passkey.createdAt, now)}</td>
                  <td>
                    {own.length > 1 ? (
                      <div className="admin-account__actions">
                        {/* Two devices of the same maker have the same name: the date tells them apart. */}
                        <Button variant="text" size="sm" aria-label={`${t.opsAccount.removePasskey}: ${passkey.name}, ${momentText(passkey.createdAt, now)}`} onClick={() => ask(passkey)}>
                          {t.opsAccount.removePasskey}
                        </Button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : passkeys.isError ? (
        <EmptyState
          role="alert"
          tone="danger"
          title={t.ops.loadError}
          actions={
            <Button busy={passkeys.isFetching} onClick={() => void passkeys.refetch()}>
              {t.ops.retry}
            </Button>
          }
        />
      ) : null}
      {own?.length === 1 ? <p className="mfp-text-caption mfp-text-secondary">{t.opsAccount.onlyPasskey}</p> : null}
      {asked ? (
        <ConfirmDialog
          title={t.opsAccount.removePasskeyTitle(asked.name)}
          body={t.opsAccount.removePasskeyBody(dateTimeText(asked.createdAt))}
          confirm={t.opsAccount.removePasskey}
          passkey
          busy={remove.isPending || remove.data === false}
          error={remove.isError ? t.ops.actionFailed : null}
          onConfirm={() => confirm(asked)}
          onClose={() => setAsked(null)}
        />
      ) : null}
    </section>
  );
}
