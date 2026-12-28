import { Avatar, avatarToneFor, Card } from '@mfp/ui';
import { useId, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useUsersFamiliesHost } from '../../../di/users-families-host.tsx';
import type { Reason } from '../../../domain/reason.ts';
import type { Device, LoginProvider, UserRecord } from '../../../domain/records.ts';
import { lastAccess, shortDate } from './dates.ts';
import { FAMILIES_PATH, recordPath, type CameFromMember } from './paths.ts';
import { reasonName } from './ReasonDialog.tsx';
import { BlockBanner, Breadcrumb, Facts, RecordFrame, roleName, StatusBadge } from './record-parts.tsx';
import { t } from './texts.ts';
import { TimelineTable } from './Timeline.tsx';
import { useUserRecord } from './use-record.ts';
import './users-families.css';

const deviceName = (device: Device): string => ({ android: t.opsUser.channelAndroid, ios: t.opsUser.channelIos, web: t.ops.channelWeb })[device];

const loginName = (providers: readonly LoginProvider[]): string =>
  providers.map((p) => (p === 'google' ? 'Google' : t.profile.passwordAccount)).join(' · ') || '—';
const accountName = (providers: readonly LoginProvider[]): string => (providers.includes('google') ? t.opsUser.accountGoogle : t.profile.passwordAccount);

/** "Português (Brasil)", in the language of the dashboard. */
const languageName = (locale: string | null): string => {
  if (!locale) return '—';
  const shown = document.documentElement.lang || 'pt-BR';
  const name = new Intl.DisplayNames(shown, { type: 'language' }).of(locale) ?? locale;
  return name.charAt(0).toLocaleUpperCase(shown) + name.slice(1);
};

function Record({ user, reason }: { readonly user: UserRecord; readonly reason: Reason }) {
  const [tab, open] = useState<'record' | 'timeline'>('record');
  const tabs = useId();
  const { mcpAccessCard, keepReason } = useUsersFamiliesHost();
  const now = new Date();
  const [latest] = user.sessions;
  const { family, block } = user;
  const familyPath = family ? recordPath({ kind: 'family', id: family.id }) : '';
  const fromHere: CameFromMember = { fromUserId: user.id };
  const devices = [...new Set(user.sessions.map((s) => deviceName(s.device)))].join(', ');
  return (
    <>
      <Breadcrumb current={user.name} via={family ? { to: familyPath, name: family.name, state: fromHere } : null} />
      <header className="admin-head">
        <div className="admin-record__title">
          <Avatar name={user.name} tone={avatarToneFor(user.id)} size="lg" />
          <div>
            <p className="mfp-top-bar__overline">{t.opsSearch.user}</p>
            <h1 className="mfp-text-h1">{user.name}</h1>
            <p className="mfp-text-body-sm mfp-text-secondary">
              {[user.email, user.id, ...(user.loginProviders.length ? [accountName(user.loginProviders)] : [])].join(' · ')}
            </p>
          </div>
          <StatusBadge status={user.status} of="user" />
        </div>
      </header>
      {block ? (
        <BlockBanner title={t.opsUser.blockedSince(lastAccess(block.since, now), block.by)}>{t.opsUser.blockedReason(reasonName(block.reason), user.name)}</BlockBanner>
      ) : null}
      <div className="mfp-tabs" role="tablist">
        {(['record', 'timeline'] as const).map((name) => (
          <button key={name} type="button" className="mfp-tabs__tab" role="tab" id={`${tabs}-${name}`} aria-selected={name === tab} onClick={() => open(name)}>
            {t.opsUser[name]}
          </button>
        ))}
      </div>
      {tab === 'timeline' ? (
        <div role="tabpanel" aria-labelledby={`${tabs}-timeline`}>
          <TimelineTable owner={{ userId: user.id }} reason={reason} />
        </div>
      ) : (
        <div className="admin-record" role="tabpanel" aria-labelledby={`${tabs}-record`}>
          <div className="admin-record__column">
            <Card titleAs="h2" title={t.opsUser.account}>
              <Facts
                items={[
                  [t.opsSearch.name, user.name],
                  [t.opsUser.email, user.email],
                  [t.opsUser.login, loginName(user.loginProviders)],
                  [t.opsUser.language, languageName(user.locale)],
                  [t.opsUser.units, user.units === 'metric' ? t.opsUser.unitsMetric : t.opsUser.unitsImperial],
                  [t.opsUser.createdOn, user.createdAt ? shortDate(user.createdAt) : '—'],
                  [t.ops.lastAccess, [lastAccess(user.lastAccessAt, now), ...(latest ? [deviceName(latest.device)] : [])].join(' · ')],
                  [t.opsUser.activeSessions, user.sessions.length ? `${user.sessions.length} (${devices})` : '0'],
                ]}
              />
            </Card>
            {family ? (
              <Card titleAs="h2" title={t.opsSearch.family}>
                <Facts
                  items={[
                    [t.opsSearch.family, <Link key="family" to={familyPath} state={fromHere}>{family.name}</Link>],
                    [t.opsUser.role, roleName(family.role)],
                    [t.opsUser.joinedOn, shortDate(family.joinedAt)],
                  ]}
                />
              </Card>
            ) : null}
          </div>
          {family && mcpAccessCard ? (
            <div className="admin-record__column">{mcpAccessCard({ userId: user.id, name: user.name, dependent: family.role === 'dependent', blocked: user.status === 'blocked', reason, keepReason: () => keepReason(user.id) })}</div>
          ) : null}
        </div>
      )}
    </>
  );
}

/** RF-BKO-VISAO-002. The actions come with RF-BKO-ACAO. */
export function UserRecordPage() {
  const { userId = '' } = useParams();
  const navigate = useNavigate();
  return (
    <RecordFrame key={userId} id={userId} record={useUserRecord(userId)} onLeave={() => void navigate(FAMILIES_PATH)}>
      {(user, reason) => <Record user={user} reason={reason} />}
    </RecordFrame>
  );
}
