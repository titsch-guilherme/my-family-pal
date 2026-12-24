import { Badge, Banner, Button, Card, ProgressBar, useSnackbar } from '@mfp/ui';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { useAssistantMonitoring } from '../../../di/assistant-monitoring-dependencies.tsx';
import type { Pause } from '../../../domain/controls.ts';
import { capOf, pausable, targetOf, type FamilyAction, type FamilyCap, type FamilyMonth, type OpenFamily } from '../../../domain/family-assistant.ts';
import { SettingsRefusal } from '../../../domain/settings.ts';
import './assistant-usage.css';
import { failureText } from './failure.ts';
import { FamilyActionDialog, type FamilyRequest } from './FamilyActionDialog.tsx';
import { cents, dayAndMonth, fullDate, moment, nearDay, whole } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { t } from './texts.ts';
import { CONFIRMED_PARAM, useSettings } from './use-assistant-usage.ts';
import { PAUSE_PARAM } from './paths.ts';
import { useFamilyAction, useFamilyMonth, useFamilyPauses } from './use-family-assistant.ts';

const capText = ({ capUsd, exception }: FamilyCap): string => {
  if (!exception) return t.opsFamily.usageDefaultCap(cents(capUsd));
  return exception.until ? t.opsFamily.usageException(cents(capUsd), fullDate(exception.until)) : t.opsFamily.usageExceptionOpen(cents(capUsd));
};

const cutsText = ({ toolCalls, duration, modelCalls, inputTokens }: FamilyMonth['cuts']): string => {
  const [tools, time, other] = [toolCalls, duration, modelCalls + inputTokens];
  const total = whole(tools + time + other);
  if (tools + time + other === 0) return total;
  return other === 0 ? t.opsFamily.limitedRequestsValue(total, whole(tools), whole(time)) : t.opsFamily.limitedRequestsAll(total, whole(tools), whole(time), whole(other));
};

function Situation({ month, cap, paused }: { readonly month: FamilyMonth | null; readonly cap: FamilyCap; readonly paused: boolean }) {
  if (paused) return <Badge tone="warning">{t.opsFamily.paused}</Badge>;
  if (month && !month.available) return <Badge tone="warning">{t.opsUsage.unavailableUntil(dayAndMonth(month.resetsOn))}</Badge>;
  return cap.exception ? <Badge tone="info">{t.opsUsage.withException}</Badge> : <Badge tone="success">{t.opsUsage.available}</Badge>;
}

const pauseTitle = ({ userName, userId, until }: Pause): string => {
  if (userId === null) return until ? t.opsFamily.familyPausedUntil(nearDay(until)) : t.opsFamily.familyPaused;
  const name = userName ?? userId;
  return until ? t.opsFamily.personPausedUntil(name, nearDay(until)) : t.opsFamily.personPaused(name);
};

const doneText = (action: FamilyAction): string | null => {
  if (action.type === 'remove-cap') return t.opsFamily.capRemoved;
  if (action.type !== 'set-cap') return null;
  return action.until ? t.opsFamily.capSaved(cents(action.capUsd), fullDate(action.until)) : t.opsFamily.capSavedOpen(cents(action.capUsd));
};

/** The first of the next month, when nobody of the family used the assistant in this one. */
const nextMonth = (): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
};

/** The action confirmed before the sign-in runs when the operator comes back from it. */
function useReturnFromSignIn({ waiting, resume }: Pick<ReturnType<typeof useFamilyAction>, 'waiting' | 'resume'>, onDone: (action: FamilyAction) => void) {
  const [params, setParams] = useSearchParams();
  const notify = useSnackbar();
  const confirmed = params.get(CONFIRMED_PARAM);
  const handled = useRef<string | null>(null);
  useEffect(() => {
    // Always read, so an action the operator gave up on is forgotten.
    const action = waiting(confirmed);
    // React may repeat the effect: each confirmation is handled once.
    if (!confirmed || handled.current === confirmed) return;
    handled.current = confirmed;
    setParams({}, { replace: true });
    const failed = (error: unknown) => notify({ text: failureText(error), tone: 'error', duration: 0 });
    if (action) resume({ action, confirmationId: confirmed }).then(() => onDone(action), failed);
    // The sign-in took longer than the confirmation lasts: without this the operator would think it was done.
    else failed(new SettingsRefusal('not-done'));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the arrival from the sign-in matters
  }, [confirmed]);
}

/** RF-BKO-USOIA-005 C01, -003 and -007, in the record of the family. */
export function FamilyAssistantCard({ family }: { readonly family: OpenFamily }) {
  const { canChange } = useAssistantMonitoring();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const notify = useSnackbar();
  const month = useFamilyMonth(family);
  const settings = useSettings();
  const controls = useFamilyPauses(family.familyId);
  const action = useFamilyAction(pathname);
  const [asked, setAsked] = useState<FamilyRequest | null>(null);
  const done = (made: FamilyAction) => {
    const text = doneText(made);
    if (text) notify({ text });
  };
  useReturnFromSignIn(action, done);

  const parts = [month, settings, controls];
  if (month.data === undefined || !settings.data || !controls.data) {
    if (!parts.some(({ isError }) => isError)) return null;
    return (
      <Card titleAs="h2" title={t.opsFamily.assistantThisMonth}>
        <LoadFailed busy={parts.some(({ isFetching }) => isFetching)} onRetry={() => parts.forEach((part) => part.isError && void part.refetch())} />
      </Card>
    );
  }

  const cap = capOf(settings.data, family.familyId);
  const pauses = controls.data;
  const targets = pausable(family, pauses);
  // An alert brings the operator here to pause one person (RF-BKO-USOIA-007 C05).
  const fromAlert = targets.find(({ user }) => user !== null && user.userId === params.get(PAUSE_PARAM));
  const request: FamilyRequest | null = asked ?? (canChange && fromAlert ? { type: 'pause', targets, chosen: fromAlert } : null);

  const { confirm } = action;
  const ask = (next: FamilyRequest) => {
    confirm.reset();
    setAsked(next);
  };
  const close = () => {
    setAsked(null);
    if (params.has(PAUSE_PARAM)) setParams((now) => (now.delete(PAUSE_PARAM), now), { replace: true });
  };
  const percent = whole(Math.floor(month.data?.percentOfCap ?? 0));
  return (
    <Card>
      <div className="admin-usage__alert-title">
        <h2 className="mfp-card__title">{t.opsFamily.assistantThisMonth}</h2>
        <Situation month={month.data} cap={cap} paused={pauses.length > 0} />
      </div>
      <div className="admin-usage__month">
        <ProgressBar tone="assistente" label={t.opsFamily.usageBar} value={month.data?.percentOfCap ?? 0} valueText={t.opsFamily.usagePercent(percent)} />
        <p className="mfp-progress-label">
          <span>{t.opsFamily.usagePercent(percent)}</span>
          <span>{capText(cap)}</span>
        </p>
      </div>
      <dl className="admin-usage__facts">
        <dt>{t.opsFamily.resetsOn}</dt>
        <dd>{fullDate(month.data?.resetsOn ?? nextMonth())}</dd>
        <dt>{t.opsFamily.limitedRequests}</dt>
        <dd>{month.data ? cutsText(month.data.cuts) : whole(0)}</dd>
      </dl>
      {pauses.map((pause) => (
        <Banner key={pause.userId ?? pause.familyId} tone="warning" className="admin-usage__pause" title={pauseTitle(pause)}>
          {t.opsFamily.pausedReason(pause.reason, pause.by, moment(pause.since))}
        </Banner>
      ))}
      {canChange ? (
        <div className="mfp-card__actions">
          <Button variant="outline" onClick={() => ask({ type: 'set-cap', cap })}>
            {cap.exception ? t.opsFamily.capChange : t.opsFamily.capSet}
          </Button>
          {cap.exception ? (
            <Button variant="outline" onClick={() => ask({ type: 'remove-cap', cap })}>
              {t.opsFamily.capRemove}
            </Button>
          ) : null}
          {targets[0] ? (
            <Button variant="outline" onClick={() => ask({ type: 'pause', targets, chosen: targets[0]! })}>
              {t.opsFamily.pause}
            </Button>
          ) : null}
          {pauses.length > 0 ? (
            <Button variant="outline" onClick={() => ask({ type: 'resume', targets: pauses.map((pause) => ({ ...targetOf(pause), until: pause.until })) })}>
              {t.opsFamily.resume}
            </Button>
          ) : null}
        </div>
      ) : null}
      {request ? (
        <FamilyActionDialog
          family={family}
          request={request}
          busy={confirm.isPending || confirm.data === false}
          error={confirm.error ? failureText(confirm.error) : null}
          onConfirm={(chosen) =>
            confirm.mutate(chosen, {
              onSuccess: (made) => {
                if (!made) return;
                close();
                done(chosen);
              },
            })
          }
          onClose={close}
        />
      ) : null}
    </Card>
  );
}
