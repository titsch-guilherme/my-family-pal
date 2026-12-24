import { SettingsRefusal } from '../../../domain/settings.ts';
import { t } from './texts.ts';

export const failureText = (error: unknown): string => {
  switch (error instanceof SettingsRefusal ? error.reason : 'not-done') {
    case 'role-not-allowed':
      return t.ops.notAllowed;
    case 'saved-in-part':
      return t.opsUsage.savedInPart;
    case 'outcome-unknown':
      return t.opsUsage.outcomeUnknown;
    default:
      return t.ops.actionFailed;
  }
};
