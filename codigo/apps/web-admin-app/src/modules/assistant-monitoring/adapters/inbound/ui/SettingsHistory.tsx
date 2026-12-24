import { Button, Card } from '@mfp/ui';
import type { Channel, SettingChange, SettingName, UsageSettings } from '../../../domain/settings.ts';
import { dateAndTime, settingValue } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { settingName, t } from './texts.ts';
import { useSettingChanges } from './use-assistant-usage.ts';

const channelName = (channel: Channel | null): string => {
  if (channel === 'web') return t.ops.channelWeb;
  if (channel === 'api') return t.ops.channelApi;
  return channel === 'mcp' ? t.ops.channelMcp : '—';
};

/** RF-BKO-USOIA-006: who changed what; `onRevert` puts the previous value back in the form. */
export function SettingsHistory(props: { readonly exceptions: UsageSettings['exceptions']; readonly onRevert: ((setting: SettingName, value: number) => void) | null }) {
  const { exceptions, onRevert } = props;
  const changes = useSettingChanges();
  const about = (change: SettingChange): string => {
    if ('setting' in change.about) return settingName(change.about.setting);
    const { familyId } = change.about;
    return t.opsUsage.exceptionOf(exceptions.find((e) => e.familyId === familyId)?.familyName ?? familyId);
  };
  if (!changes.data) return changes.isError ? <LoadFailed busy={changes.isFetching} onRetry={() => void changes.refetch()} /> : null;

  return (
    <Card titleAs="h2" title={t.opsUsage.history}>
      <div className="mfp-data-table__wrap admin-usage__history">
        <table className="mfp-data-table mfp-data-table--compact">
          <thead>
            <tr>
              <th scope="col">{t.ops.when}</th>
              <th scope="col">{t.ops.change}</th>
              <th scope="col">{t.ops.reason}</th>
              <th scope="col">{t.ops.by}</th>
              <th scope="col">{t.ops.channel}</th>
              {onRevert ? <th scope="col">{t.opsUsage.action}</th> : null}
            </tr>
          </thead>
          <tbody>
            {changes.data.pages
              .flatMap((page) => page.items)
              .map((change, index) => {
                const setting = 'setting' in change.about ? change.about.setting : null;
                const shown = (value: number | null) => (value === null ? '—' : settingValue(setting ?? 'monthlyCap', value));
                const { previous } = change;
                return (
                  <tr key={index}>
                    <td>{dateAndTime(change.at)}</td>
                    <td>
                      {about(change)} <span className="mfp-data-table__diff-old">{shown(previous)}</span> → <span className="mfp-data-table__diff-new">{shown(change.current)}</span>
                    </td>
                    <td>{change.reason ?? '—'}</td>
                    <td>{change.by}</td>
                    <td>{channelName(change.channel)}</td>
                    {onRevert ? (
                      <td>
                        {setting && previous !== null ? (
                          <Button variant="text" size="sm" className="admin-usage__revert" onClick={() => onRevert(setting, previous)}>
                            {t.opsUsage.revertTo(shown(previous))}
                          </Button>
                        ) : null}
                      </td>
                    ) : null}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      {changes.hasNextPage ? (
        <Button variant="text" size="sm" busy={changes.isFetchingNextPage} onClick={() => void changes.fetchNextPage()}>
          {t.opsUsage.loadMore}
        </Button>
      ) : null}
    </Card>
  );
}
