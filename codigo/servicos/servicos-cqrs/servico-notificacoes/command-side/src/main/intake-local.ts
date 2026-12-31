import type { SqsEventLike } from '@mfp/service-kit';
import { assertLocalEnv } from '@mfp/service-kit/local';
import { createDocumentClient } from '@mfp/servico-notificacoes-shared/dynamodb';
import { createIntakeConsumer, workerOf } from '../adapters/inbound/sqs/consumers.ts';
import { LocalSchedules } from '../adapters/outbound/dynamodb/local-schedules.ts';
import { loadConfig } from './config.ts';
import { composeIntake } from './container.ts';

// The events in the local environment (codigo/ambiente-local): the same handler, with the schedules in the table.
const config = loadConfig(process.env);
assertLocalEnv(config.env);
const consume = createIntakeConsumer(await composeIntake(config, { schedules: new LocalSchedules(createDocumentClient(), config.tableName as string) }), workerOf('intake', config));

export const handler = async (event: SqsEventLike | { readonly Records?: undefined }) => (event.Records ? consume(event) : undefined);
