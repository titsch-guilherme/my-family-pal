import { RemovalPolicy } from 'aws-cdk-lib';
import type { EnvConfig } from '../envs/_schema.ts';

/**
 * Removal policy of what must outlive a stack in prod (`data.retainOnDelete`): the log groups that hold the
 * investigation of an incident and the secrets in-flight flows depend on (TRV-008, RNF-CUSTOS-007). Elsewhere it goes
 * with the stack.
 */
export const retainInProd = (config: EnvConfig): RemovalPolicy => (config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY);
