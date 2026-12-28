// Connects the member preferences store (@mfp/web-navigation, ADR-0070) to servico-identidade-familia while there is a
// session: reads QRY-GetMyPreferences when the session starts and when the tab comes back online, sends
// CMD-UpdateMyPreferences for each change. Without a session this tab forgets the preferences (they belong to the account).

import { useSession } from '@mfp/web-auth/react';
import { command, query } from '@mfp/web-networking';
import { useHttpClient } from '@mfp/web-networking/react';
import {
  configureMemberPreferences,
  refreshMemberPreferences,
  retryMemberPreferences,
  type MemberPreferences,
  type PreferencesBackend,
} from '@mfp/web-navigation';
import { useEffect } from 'react';

export function MemberPreferencesSync() {
  const { status, session } = useSession();
  const http = useHttpClient('api');
  const subject = status === 'authenticated' ? session?.user.subject ?? null : null;

  useEffect(() => {
    if (!subject) {
      // Also when the session only expired: the same person finds what was not sent (DIV-2501). Signing out erases it (`device-data.ts`).
      configureMemberPreferences(null, { keepUnsent: true });
      return;
    }
    const backend: PreferencesBackend = {
      load: () => query<MemberPreferences>(http, { service: 'family', name: 'GetMyPreferences', params: {} }),
      save: async (update) => void (await command(http, { service: 'family', name: 'UpdateMyPreferences', body: update })),
    };
    configureMemberPreferences(backend, { member: subject });
    const online = () => {
      void retryMemberPreferences();
      void refreshMemberPreferences().catch(() => undefined);
    };
    window.addEventListener('online', online);
    return () => window.removeEventListener('online', online);
  }, [subject, http]);

  return null;
}
