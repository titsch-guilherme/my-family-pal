import { Badge, Banner, Button, Card, ProgressBar, SegmentedControl, StatGroup } from '@mfp/ui';
import { useState } from 'react';
import { Link } from 'react-router';
import { aboveTarget, matching, mayHaveMore, type FamilyUsage, type MonthSummary, type UsageFilter } from '../../../domain/usage.ts';
import { cents, dayAndMonth, whole } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { t } from './texts.ts';
import { useMonthUsage } from './use-assistant-usage.ts';

const familyCount = (count: number): string => (count === 1 ? t.opsUsage.familiesOne : t.opsUsage.families(whole(count)));

function Bands({ summary }: { readonly summary: MonthSummary }) {
  const { bands, activeFamilies } = summary;
  return (
    <Card titleAs="h2" title={t.opsUsage.bandsTitle}>
      <div className="admin-usage__bands">
        {[
          [t.opsUsage.band0, bands.upTo50] as const,
          [t.opsUsage.band50, bands.from50To80] as const,
          [t.opsUsage.band80, bands.from80To100] as const,
          [t.opsUsage.band100, bands.atCap] as const,
        ].map(([label, count]) => (
          <div key={label}>
            <p className="mfp-progress-label admin-usage__band">
              <span>{label}</span>
              <span>{familyCount(count)}</span>
            </p>
            <ProgressBar label={label} value={activeFamilies ? Math.round((count / activeFamilies) * 100) : 0} valueText={familyCount(count)} />
          </div>
        ))}
      </div>
    </Card>
  );
}

function Cuts({ summary }: { readonly summary: MonthSummary }) {
  const { cuts, targetUsd } = summary;
  return (
    <Card titleAs="h2" title={t.opsUsage.cutsTitle}>
      <dl className="admin-usage__facts">
        <dt>{t.opsUsage.toolCalls}</dt>
        <dd>{whole(cuts.toolCalls)}</dd>
        <dt>{t.opsUsage.duration}</dt>
        <dd>{whole(cuts.duration)}</dd>
        <dt>{t.opsUsage.modelCalls}</dt>
        <dd>{whole(cuts.modelCalls)}</dd>
        <dt>{t.opsUsage.inputTokens}</dt>
        <dd>{whole(cuts.inputTokens)}</dd>
      </dl>
      <p className="mfp-text-caption mfp-text-secondary admin-usage__note">{t.opsUsage.targetNote(cents(targetUsd))}</p>
    </Card>
  );
}

function Situation({ family }: { readonly family: FamilyUsage }) {
  if (!family.available) return <Badge tone="warning">{t.opsUsage.unavailableUntil(dayAndMonth(family.resetsOn))}</Badge>;
  return family.exception ? <Badge tone="info">{t.opsUsage.withException}</Badge> : <Badge tone="success">{t.opsUsage.available}</Badge>;
}

/** RF-BKO-USOIA-005 C02: the month against the target, and the families closest to the cap. */
export function MonthTab() {
  const usage = useMonthUsage();
  const [filter, setFilter] = useState<UsageFilter>('all');
  const summary = usage.data?.pages[0]?.summary;
  if (!usage.data || !summary) return usage.isError ? <LoadFailed busy={usage.isFetching} onRetry={() => void usage.refetch()} /> : null;

  const loaded = usage.data.pages.flatMap((page) => page.families);
  const families = matching(loaded, filter);
  const { cuts } = summary;
  return (
    <>
      {aboveTarget(summary) ? <Banner tone="warning">{t.opsUsage.aboveTarget(cents(summary.averageUsd), cents(summary.targetUsd))}</Banner> : null}
      <StatGroup
        className="admin-usage__stats"
        stats={[
          { label: t.opsUsage.monthCost(whole(summary.activeFamilies)), value: `${t.opsUsage.currency} ${cents(summary.costUsd)}` },
          { label: t.opsUsage.average, value: `${t.opsUsage.currency} ${cents(summary.averageUsd)}` },
          { label: t.opsUsage.atCap, value: whole(summary.familiesAtCap) },
          { label: t.opsUsage.limitedRequests, value: whole(cuts.toolCalls + cuts.duration + cuts.modelCalls + cuts.inputTokens) },
        ]}
      />
      <div className="admin-usage__grid">
        <Bands summary={summary} />
        <Cuts summary={summary} />
      </div>
      <div className="admin-usage__filter">
        <SegmentedControl
          label={t.opsUsage.filterLabel}
          mode="pressed"
          value={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: t.opsUsage.filterAll },
            { id: 'above-80', label: t.opsUsage.filterAbove80 },
            { id: 'at-cap', label: t.opsUsage.filterAtCap },
          ]}
        />
      </div>
      <div className="mfp-data-table__wrap">
        <table className="mfp-data-table">
          <caption>{t.opsUsage.nearCap}</caption>
          <thead>
            <tr>
              <th scope="col">{t.opsUsage.family}</th>
              <th scope="col" className="mfp-data-table__num">
                {t.opsUsage.capUse}
              </th>
              <th scope="col">{t.opsUsage.cap}</th>
              <th scope="col">{t.ops.status}</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.familyId}>
                <td>
                  <Link className="mfp-data-table__row-link" to={`/families/${encodeURIComponent(family.familyId)}`}>
                    {family.familyName}
                  </Link>
                </td>
                <td className="mfp-data-table__num">{whole(Math.floor(family.percentOfCap))}%</td>
                <td>{family.exception ? t.opsUsage.capException(cents(family.capUsd)) : t.opsUsage.capDefault}</td>
                <td>
                  <Situation family={family} />
                </td>
              </tr>
            ))}
            {families.length === 0 ? (
              <tr>
                <td colSpan={4}>{t.opsUsage.noFamilies}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {usage.hasNextPage && mayHaveMore(loaded, filter) ? (
        <Button variant="text" className="admin-usage__more" busy={usage.isFetchingNextPage} onClick={() => void usage.fetchNextPage()}>
          {t.opsUsage.loadMore}
        </Button>
      ) : null}
    </>
  );
}
