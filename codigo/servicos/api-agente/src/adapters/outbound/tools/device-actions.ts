import type { MessagePart } from '../../../domain/conversation.ts';
import type { ToolContext, ToolOutcome } from '../../../ports/tools.ts';

type Args = Readonly<Record<string, unknown>>;
type Ask = () => Promise<ToolOutcome>;

/** The link itself never goes in the part, nor to the model: the app asks the service for it at the touch (RN-IA-CONVERSA-011). */
export const shareInviteButton = (inviteId: string): MessagePart => ({ type: 'device_action', action: 'share_invite', labelKey: 'assistant.card.shareInvite', payloadRef: inviteId, state: 'available' });

const SCANNER_BUTTON: MessagePart = { type: 'device_action', action: 'open_barcode_scanner', labelKey: 'assistant.card.openScanner', state: 'available' };

const shareInviteAgain = async (_context: ToolContext, _args: Args, ask: Ask): Promise<ToolOutcome> => {
  const outcome = await ask();
  if (outcome.state === 'rejected') return { ...outcome, reason: 'This invite has no valid link: look at its state in the list of pending invites. An expired one is renewed.' };
  if (outcome.state !== 'ok') return outcome;
  const { inviteId, expiresAt } = outcome.result as { inviteId: string; expiresAt: string };
  return { state: 'ok', result: { button: 'share_invite', expiresAt, message: 'The app shows the button. Nothing was sent: the person touches it and picks where to share.' }, shown: [shareInviteButton(inviteId)] };
};

const lookupBarcode = async ({ caller }: ToolContext, { barcode }: Args, ask: Ask): Promise<ToolOutcome> => {
  if (barcode) return ask();
  // The web-app reads no codes with the camera (ADR-0048).
  if (caller.platform === 'web') return { state: 'ok', result: { button: null, message: 'This device has no code reader. Suggest searching for the food by name, or typing the number under the code.' } };
  return { state: 'ok', result: { button: 'open_barcode_scanner', message: 'The app shows the button. The person touches it and points the camera at the code.' }, shown: [SCANNER_BUTTON] };
};

/** By query: the ones whose answer is a button of the device, which only acts at the touch of the person (RF-IA-CONVERSA-010). */
export const DEVICE_QUERIES: Readonly<Record<string, (context: ToolContext, args: Args, ask: Ask) => Promise<ToolOutcome>>> = {
  GetInviteShareLink: shareInviteAgain,
  LookupFoodByBarcode: lookupBarcode,
};
