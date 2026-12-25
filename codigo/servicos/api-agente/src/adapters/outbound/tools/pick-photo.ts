import type { AssistantTool } from '../../../ports/tools.ts';

/** The button that opens the camera or the gallery (RN-IA-RECEITA-002). It has no contract: only the touch of the person reaches the photos (RN-IA-CONVERSA-011). */
export const pickPhoto: Omit<AssistantTool, 'validate'> = {
  name: 'pick_photo',
  description: 'Shows the button for the person to take or choose a photo, when they want to do something from a photo that did not come with the request, or when the one that came cannot be read.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {}, required: [] },
  run: () =>
    Promise.resolve({
      state: 'ok',
      result: { button: 'pick_photo', message: 'The app shows the button. The person touches it, and the photo comes with their next message.' },
      shown: [{ type: 'device_action', action: 'pick_photo', labelKey: 'assistant.card.pickPhoto', state: 'available' }],
    }),
};
