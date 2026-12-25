import type { ActionRequest, ActionRequests } from '../../domain/action-request.ts';

/** Today at 11:19, as in the approved prototype. */
const untilPrototypeTime = (): Date => {
  const at = new Date();
  at.setHours(11, 19, 0, 0);
  return at;
};

/** The request of the approved prototype: synthetic data. Any other link is no longer valid. */
export function createFakeActionRequests(): ActionRequests {
  let request: ActionRequest = {
    id: 'req_4830',
    client: 'Claude Code',
    target: 'Marina',
    effect: 'Remover Marina da Família de Guilherme: perde o acesso aos dados da família. A conta continua existindo. Não dá para desfazer por aqui.',
    reason: 'Pedido do administrador da família (caso 4830)',
    approved: false,
    expiresAt: untilPrototypeTime(),
  };
  return {
    find: async (id) => (id === request.id ? request : null),
    async approve(id) {
      if (id !== request.id) return 'gone';
      request = { ...request, approved: true };
      return 'approved';
    },
  };
}
