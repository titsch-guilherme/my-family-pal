import { Field } from '@mfp/ui';
import { useState } from 'react';
import { Link } from 'react-router';
import type { CapException } from '../../../domain/settings.ts';
import { cents, fullDate, whole } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { t } from './texts.ts';
import { useSettings } from './use-assistant-usage.ts';

/** Accents and case do not matter: "familia" finds "Família". */
const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const about = (exceptions: readonly CapException[], typed: string): readonly CapException[] => {
  const term = plain(typed.trim());
  return exceptions.filter(({ familyId, familyName }) => plain(familyName).includes(term) || familyId.toLowerCase() === term);
};

/** The families whose cap is not the default; the exception itself changes in the record of the family. */
export function ExceptionsTab() {
  const settings = useSettings();
  const [typed, setTyped] = useState('');
  if (!settings.data) return settings.isError ? <LoadFailed busy={settings.isFetching} onRetry={() => void settings.refetch()} /> : null;

  const { exceptions } = settings.data;
  return (
    <>
      <Field
        className="admin-usage__search"
        label={t.opsUsage.family}
        type="search"
        autoComplete="off"
        placeholder={t.opsUsage.familyField}
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
      />
      <div className="mfp-data-table__wrap">
        <table className="mfp-data-table">
          <caption>{t.opsUsage.exceptionsCaption(whole(exceptions.length))}</caption>
          <thead>
            <tr>
              <th scope="col">{t.opsUsage.family}</th>
              <th scope="col">{t.opsUsage.cap}</th>
              <th scope="col">{t.ops.until}</th>
              <th scope="col">{t.ops.reason}</th>
              <th scope="col">{t.ops.by}</th>
            </tr>
          </thead>
          <tbody>
            {about(exceptions, typed).map((exception) => (
              <tr key={exception.familyId}>
                <td>
                  <Link className="mfp-data-table__row-link" to={`/families/${encodeURIComponent(exception.familyId)}`}>
                    {exception.familyName}
                  </Link>
                </td>
                <td>
                  {t.opsUsage.currency} {cents(exception.capUsd)}
                </td>
                <td>{exception.until ? fullDate(exception.until) : t.opsUsage.noDate}</td>
                <td>{exception.reason}</td>
                <td>{exception.by}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
