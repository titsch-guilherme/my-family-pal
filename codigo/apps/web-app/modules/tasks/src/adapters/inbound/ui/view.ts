import type { AvatarTone } from '@mfp/ui';
import type { BoardContext } from '../../../domain/board.ts';
import { t } from './texts.ts';

export const nameOf = (context: BoardContext, memberId: string | null): string => context.members.find((m) => m.memberId === memberId)?.displayName ?? '';

export const nameWithYou = (context: BoardContext, memberId: string): string => `${nameOf(context, memberId)}${memberId === context.memberId ? ` ${t.common.youSuffix}` : ''}`;

/** The member's colour on every screen: their place in the family. */
export const toneOf = (context: BoardContext, memberId: string): AvatarTone => ((Math.max(0, context.members.findIndex((m) => m.memberId === memberId)) % 4) + 1) as AvatarTone;

export const starsWord = (count: number): string => (count === 1 ? t.tasks.starWord : t.tasks.starsWord);
export const starsText = (count: number): string => (count === 1 ? t.tasks.starCount(count) : t.tasks.starsCount(count));
