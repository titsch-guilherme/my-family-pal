import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHttpFamilyGateway } from '../src/adapters/outbound/http-family-gateway.ts';

const VALID = { state: 'valid', type: 'join', familyName: 'Silva', inviterFirstName: 'Ana', invitedName: 'Rui' };

const gatewayAnswering = (answers: readonly object[]) => {
  const left = [...answers];
  const request = vi.fn(async () => ({ status: 200, headers: new Headers(), data: left.length > 1 ? left.shift() : left[0], correlationId: 'c' }));
  return { request, gateway: createHttpFamilyGateway({ request } as never) };
};

describe('HTTP adapter: invite preview read before the projection catches up', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RF-IDF-CONVITE-009] C01 an invite opened right after it was created is read again and comes back valid', async () => {
    const { request, gateway } = gatewayAnswering([{ state: 'unavailable' }, VALID]);
    const result = gateway.getInvitePreview('token');
    await vi.runAllTimersAsync();
    expect(await result).toEqual(VALID);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('[RF-IDF-CONVITE-011] C01 an invite that stays unavailable is answered as unavailable within 2 seconds', async () => {
    const { request, gateway } = gatewayAnswering([{ state: 'unavailable' }]);
    const result = gateway.getInvitePreview('token');
    await vi.advanceTimersByTimeAsync(2000);
    expect(await result).toEqual({ state: 'unavailable' });
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('a valid invite is read only once', async () => {
    const { request, gateway } = gatewayAnswering([VALID]);
    expect(await gateway.getInvitePreview('token')).toEqual(VALID);
    expect(request).toHaveBeenCalledTimes(1);
  });
});
