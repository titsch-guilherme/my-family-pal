// HTTP adapter of the reminders: servico-notificacoes (slug notifications). It reads what it wrote at once, so there is
// no version to wait for.

import { command, query, type HttpClient } from '@mfp/web-networking';
import type { ReminderChoices, RemindersGateway } from '../../domain/reminders.ts';

export const createHttpRemindersGateway = (http: HttpClient): RemindersGateway => ({
  async getReminders({ familyId }, call) {
    const { chores, events, hideDetails } = await query<ReminderChoices>(http, {
      service: 'notifications',
      name: 'GetReminderPreferences',
      params: { familyId },
      ...(call?.signal ? { signal: call.signal } : {}),
    });
    return { chores, events, hideDetails };
  },
  async updateReminders(input) {
    await command(http, { service: 'notifications', name: 'UpdateReminderPreferences', body: input });
  },
});
