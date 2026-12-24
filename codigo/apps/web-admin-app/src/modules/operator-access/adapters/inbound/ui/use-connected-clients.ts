import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { revokeClient } from '../../../application/revoke-client.ts';
import { useOperatorAccessDependencies } from '../../../di/operator-access-dependencies.tsx';
import type { RegisteredClient } from '../../../domain/connected-client.ts';

const CLIENTS_KEY = 'connected-clients';

export function useConnectedClients(operatorId: string) {
  const { connectedClients } = useOperatorAccessDependencies();
  return useQuery({ queryKey: [CLIENTS_KEY, operatorId], queryFn: ({ signal }) => connectedClients.list(operatorId, { signal }) });
}

export function useDisconnectClient() {
  const { connectedClients } = useOperatorAccessDependencies();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => connectedClients.disconnect(id),
    onSettled: () => queries.invalidateQueries({ queryKey: [CLIENTS_KEY] }),
  });
}

export function useRegisteredClients() {
  const { connectedClients } = useOperatorAccessDependencies();
  return useQuery({ queryKey: [CLIENTS_KEY, 'registered'], queryFn: ({ signal }) => connectedClients.registered({ signal }) });
}

export function useRevokeClient() {
  const { connectedClients } = useOperatorAccessDependencies();
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (client: RegisteredClient) => revokeClient(connectedClients, client),
    onSettled: () => queries.invalidateQueries({ queryKey: [CLIENTS_KEY] }),
  });
}

/** Ends this session too in the management API: the page signs out next. */
export function useDisconnectAll() {
  const { connectedClients } = useOperatorAccessDependencies();
  return useMutation({ mutationFn: () => connectedClients.disconnectAll() });
}
