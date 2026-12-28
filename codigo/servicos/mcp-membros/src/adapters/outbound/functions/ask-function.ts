import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda';

/** What the adapters need from `LambdaClient`. */
export interface LambdaClientLike {
  send(command: InvokeCommand): Promise<{ readonly FunctionError?: string | undefined; readonly Payload?: Uint8Array | undefined }>;
}

export const createLambdaClient = (): LambdaClientLike => new LambdaClient({});

/**
 * Asks a function of another service that has no route: only this server may invoke it. What came with a failure may name
 * people, so it does not go in the message.
 */
export const askFunction = async (client: LambdaClientLike, functionName: string, question: object): Promise<unknown> => {
  const { FunctionError, Payload } = await client.send(new InvokeCommand({ FunctionName: functionName, Payload: Buffer.from(JSON.stringify(question)) }));
  if (FunctionError) throw new Error(`A function did not answer: ${FunctionError}.`);
  return Payload ? (JSON.parse(Buffer.from(Payload).toString('utf8')) as unknown) : undefined;
};
