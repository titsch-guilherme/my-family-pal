// Fails the synth when a stack misses one of the tags every resource must carry (07-devops/infra-como-codigo §5).
import { Annotations, Stack, TagManager, type IAspect } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';

export const REQUIRED_TAGS = ['project', 'env', 'component', 'layer', 'data-classification', 'managed-by', 'repo'] as const;

export class RequiredTags implements IAspect {
  visit(node: IConstruct): void {
    if (!(node instanceof Stack)) return;
    const tags = (node.tags as TagManager).tagValues();
    const missing = REQUIRED_TAGS.filter((tag) => !(tag in tags));
    if (missing.length > 0) Annotations.of(node).addError(`Missing required tags: ${missing.join(', ')}`);
  }
}
