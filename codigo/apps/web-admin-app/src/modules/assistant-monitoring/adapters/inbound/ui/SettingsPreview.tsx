import { Banner } from '@mfp/ui';
import { LIMITS, type CapEffect, type PreparedChange, type SettingValues } from '../../../domain/settings.ts';
import { cents, settingValue, whole } from './format.ts';
import { limitName, t } from './texts.ts';

function CapPreview({ cap, effect }: { readonly cap: number; readonly effect: CapEffect }) {
  const { familiesLosing: losing, familiesReturning: returning } = effect;
  const [before, after] = [whole(effect.costBeforeUsd), whole(effect.costAfterUsd)];
  if (losing > 0) {
    return (
      <Banner tone="warning" title={losing === 1 ? t.opsUsage.impactTitleOne(cents(cap)) : t.opsUsage.impactTitle(cents(cap), whole(losing))}>
        {t.opsUsage.impactBody(before, after)}
      </Banner>
    );
  }
  const title = returning === 0 ? t.opsUsage.noImpactTitle(cents(cap)) : returning === 1 ? t.opsUsage.returnTitleOne(cents(cap)) : t.opsUsage.returnTitle(cents(cap), whole(returning));
  return (
    <Banner tone="info" title={title}>
      {t.opsUsage.estimate(before, after)}
    </Banner>
  );
}

/** What the change does, before it is made (RF-BKO-USOIA-002 C01 and C02, -004 C01). */
export function SettingsPreview({ change, inForce }: { readonly change: PreparedChange; readonly inForce: SettingValues }) {
  const { values } = change.edit;
  const cap = change.parts.map((part) => part.effect).find((effect) => 'cap' in effect);
  const limits = change.parts.map((part) => part.effect).find((effect) => 'cuts' in effect);
  return (
    <>
      {cap && values.monthlyCap !== undefined ? <CapPreview cap={values.monthlyCap} effect={cap.cap} /> : null}
      {limits
        ? LIMITS.map((name) => {
            const value = values[name];
            const cuts = limits.cuts[name];
            return value === undefined ? null : (
              <Banner key={name} tone="info" title={t.opsUsage.limitChange(limitName(name), settingValue(name, inForce[name]), settingValue(name, value))}>
                {cuts === undefined ? null : t.opsUsage.limitCuts(whole(cuts))}
              </Banner>
            );
          })
        : null}
    </>
  );
}
