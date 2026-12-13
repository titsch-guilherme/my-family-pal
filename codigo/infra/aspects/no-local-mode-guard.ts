// Fails the synth when a function of an environment would run in a local mode (ADR-0067 §b): memory stores, the local
// field cipher, the memory mailer, the sample family seed or a local/test service env. Those modes exist only for
// `pnpm local:up` and the tests; the Lambda entry points refuse them too (main/container.ts), this catches the
// configuration before it reaches an account. The artifact check (scripts/verificar-sem-mock.ts) repeats it on the
// synthesized templates.
import { Annotations, Stack, Token, type IAspect } from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import type { IConstruct } from 'constructs';
import { LOCAL_MODE_ENV } from '../scripts/verificar-sem-mock.ts';

export class NoLocalModeGuard implements IAspect {
  visit(node: IConstruct): void {
    if (!(node instanceof lambda.CfnFunction)) return;
    // The L2 Function fills the environment lazily: resolve it to read the values given at construction.
    const environment = Stack.of(node).resolve(node.environment) as { variables?: Record<string, unknown> } | undefined;
    for (const [key, value] of Object.entries(environment?.variables ?? {})) {
      const rule = LOCAL_MODE_ENV[key];
      if (rule && typeof value === 'string' && !Token.isUnresolved(value) && rule.test(value)) {
        Annotations.of(node).addError(`Function in a local mode: ${key}=${value} (ADR-0067). Local modes run only on the machine.`);
      }
    }
  }
}
