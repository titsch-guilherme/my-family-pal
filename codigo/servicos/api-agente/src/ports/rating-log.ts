import type { Rating, RatingReason } from '../domain/rating.ts';

/** What the team gets of every rating: never the text of the conversation (RN-IA-CONVERSA-022). */
export type RatingLog = (
  event: 'answer.rated',
  fields: { readonly message_id: string; readonly rating: Rating | 'withdrawn'; readonly shared: boolean; readonly reason?: RatingReason },
) => void;
