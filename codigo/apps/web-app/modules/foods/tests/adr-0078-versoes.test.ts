// ADR-0078 (DEC-900): the versions an accepted command answers are recorded on the shared API client, not on the wrapper
// of this module, so a read of another module (the Home, DIV-210) waits for what was written here.
import { readYourWritesOf, type HttpClient } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpFoodsGateway } from '../src/adapters/outbound/http-foods-gateway.ts';

const versions = [{ aggregateId: 'food/a-1', version: 2 }];
const answering = (body: object): HttpClient => ({ request: async <T>() => ({ status: 200, headers: new Headers(), data: body as T, correlationId: 'c' }) });
const recorded = (http: HttpClient) => readYourWritesOf(http).readMany(() => true, async (pending) => pending);

describe('[RF-APP-DADOS-006] ADR-0078 nos comandos do módulo foods no web', () => {
  it('[RF-APP-DADOS-006] guarda no cliente da API a versão que o comando devolveu', async () => {
    const http = answering({ status: 'completed', versions });
    await createHttpFoodsGateway(http).deleteFood('f-1', 'a-1');
    expect(await recorded(http)).toEqual(versions);
  });
  it('[RF-APP-DADOS-006] um serviço que ainda não devolve versões segue como antes', async () => {
    const http = answering({ status: 'completed' });
    await createHttpFoodsGateway(http).deleteFood('f-1', 'a-1');
    expect(await recorded(http)).toEqual([]);
  });
});
