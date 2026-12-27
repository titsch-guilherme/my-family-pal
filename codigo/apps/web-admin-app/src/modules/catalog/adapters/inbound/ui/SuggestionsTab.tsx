import { Button, EmptyState, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import type { FoodSuggestion, SuggestionDecision } from '../../../domain/food-suggestions.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { Pager, usePages } from './Pager.tsx';
import { ReasonDialog } from './ReasonDialog.tsx';
import { baseUnit, dateText, failureText, numberText, t } from './texts.ts';
import { useReviewSuggestion, useSuggestions } from './use-base-catalog.ts';

const underName = ({ similarTo, values, state }: FoodSuggestion): string => {
  if (similarTo) return t.opsCatalog.similarItem(similarTo);
  if (!values) return '';
  return t.opsCatalog.suggestionValues(numberText(values.kcal), numberText(values.proteinG), numberText(values.carbsG), numberText(values.fatG), baseUnit(state));
};

/** RF-BKO-CATBASE-006: what the families registered, one decision at a time; many at once are for the API and the MCP. */
export function SuggestionsTab() {
  const pages = usePages();
  const [declining, setDeclining] = useState<FoodSuggestion | null>(null);
  const queue = useSuggestions(pages.cursor);
  const review = useReviewSuggestion();
  const notify = useSnackbar();
  const { data } = queue;

  const decide = (suggestion: FoodSuggestion, decision: SuggestionDecision, reason: string, done: string) =>
    review.mutate(
      { suggestion, decision, reason },
      {
        onSuccess: () => {
          setDeclining(null);
          notify({ text: done });
        },
        // The dialog says what happened to a refusal.
        ...(decision.type === 'reject' ? {} : { onError: (error) => notify({ text: failureText(error), tone: 'error', duration: 0 }) }),
      },
    );
  /** The button of the row says it is working; no other decision starts meanwhile. */
  const stateOf = ({ id }: FoodSuggestion) => ({
    disabled: review.isPending,
    busy: review.isPending && review.variables.suggestion.id === id && review.variables.decision.type !== 'reject',
  });

  if (!data) return queue.isError ? <LoadFailed query={queue} /> : null;
  return (
    <>
      {data.suggestions.length === 0 ? (
        <EmptyState title={t.opsCatalog.noSuggestions} />
      ) : (
        <div className="mfp-data-table__wrap" aria-busy={queue.isPlaceholderData}>
          <table className="mfp-data-table">
            <caption>{t.opsCatalog.suggestionsCaption}</caption>
            <thead>
              <tr>
                <th scope="col">{t.opsCatalog.suggestion}</th>
                <th scope="col">{t.opsCatalog.barcode}</th>
                <th scope="col">{t.opsCatalog.sentAt}</th>
                <th scope="col" className="mfp-data-table__num">
                  {t.opsCatalog.familiesColumn}
                </th>
                <th scope="col">
                  <span className="mfp-visually-hidden">{t.opsCatalog.decision}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.suggestions.map((suggestion) => {
                const { id, name, barcode, sentAt, families, similarTo } = suggestion;
                return (
                  <tr key={id}>
                    <td>
                      <b>{name}</b>
                      <br />
                      <span className="mfp-data-table__muted">{underName(suggestion)}</span>
                    </td>
                    <td>{barcode ?? '—'}</td>
                    <td>{dateText(sentAt)}</td>
                    <td className="mfp-data-table__num">{numberText(families)}</td>
                    <td>
                      <div className="admin-catalog__row">
                        {similarTo ? (
                          <Button
                            variant="outline"
                            size="sm"
                            aria-label={`${t.opsCatalog.mergeWith(similarTo)}: ${name}`}
                            {...stateOf(suggestion)}
                            onClick={() => decide(suggestion, { type: 'merge', itemId: similarTo }, t.opsCatalog.mergeReason(similarTo), t.opsCatalog.mergedDone(similarTo))}
                          >
                            {t.opsCatalog.mergeWith(similarTo)}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            aria-label={`${t.opsCatalog.approve}: ${name}`}
                            {...stateOf(suggestion)}
                            onClick={() => decide(suggestion, { type: 'approve' }, t.opsCatalog.approveReason, t.opsCatalog.approvedDone(name))}
                          >
                            {t.opsCatalog.approve}
                          </Button>
                        )}
                        <Button
                          variant="text"
                          size="sm"
                          disabled={review.isPending}
                          aria-label={`${t.ops.reject}: ${name}`}
                          onClick={() => {
                            review.reset();
                            setDeclining(suggestion);
                          }}
                        >
                          {t.ops.reject}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pages.number > 1 || data.nextCursor ? <Pager pages={pages} next={data.nextCursor} loading={queue.isPlaceholderData} /> : null}
      <p className="mfp-text-caption mfp-text-secondary">{t.opsCatalog.suggestionsNote}</p>
      {declining ? (
        <ReasonDialog
          title={t.opsCatalog.declineTitle(declining.name)}
          body={t.opsCatalog.declineBody}
          confirm={t.ops.reject}
          danger
          busy={review.isPending}
          error={review.error ? failureText(review.error) : null}
          onConfirm={(reason) => decide(declining, { type: 'reject' }, reason, t.opsCatalog.declinedDone)}
          onClose={() => setDeclining(null)}
        />
      ) : null}
    </>
  );
}
