// prod writes its records in the apex zone of `mfp-shared` (ADR-0003) by assuming `mfp-dns-prod-writer`, whose policy
// allows only the names prod owns (lib/platform/shared-dns-stack.ts). Each record is a custom resource that UPSERTs on
// create/update and DELETEs on delete with the role of the other account.
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cr from 'aws-cdk-lib/custom-resources';
import { Construct } from 'constructs';

export interface ApexZoneRef {
  readonly name: string;
  readonly writerRoleArn: string;
}

const policy = (role: string) =>
  cr.AwsCustomResourcePolicy.fromStatements([new iam.PolicyStatement({ actions: ['sts:AssumeRole'], resources: [role] })]);

/** Id of the apex zone, read with the writer role (`route53:ListHostedZonesByName`). */
export const apexZoneId = (scope: Construct, id: string, zone: ApexZoneRef): string => {
  const call: cr.AwsSdkCall = {
    service: 'Route53',
    action: 'listHostedZonesByName',
    parameters: { DNSName: zone.name, MaxItems: '1' },
    assumedRoleArn: zone.writerRoleArn,
    physicalResourceId: cr.PhysicalResourceId.of(`apex-zone-${zone.name}`),
    outputPaths: ['HostedZones.0.Id', 'HostedZones.0.Name'],
  };
  const lookup = new cr.AwsCustomResource(scope, id, { onCreate: call, onUpdate: call, policy: policy(zone.writerRoleArn), installLatestAwsSdk: false });
  return lookup.getResponseField('HostedZones.0.Id');
};

export interface ApexRecordProps {
  readonly zone: ApexZoneRef;
  readonly zoneId: string;
  readonly name: string;
  readonly type: 'A' | 'AAAA' | 'CNAME';
  readonly value: string;
  readonly ttl?: number;
}

/** One record of the apex zone written from this account. */
export class ApexRecord extends Construct {
  constructor(scope: Construct, id: string, props: ApexRecordProps) {
    super(scope, id);
    const change = (Action: 'UPSERT' | 'DELETE'): cr.AwsSdkCall => ({
      service: 'Route53',
      action: 'changeResourceRecordSets',
      parameters: {
        HostedZoneId: props.zoneId,
        ChangeBatch: {
          Changes: [{ Action, ResourceRecordSet: { Name: props.name, Type: props.type, TTL: props.ttl ?? 300, ResourceRecords: [{ Value: props.value }] } }],
        },
      },
      assumedRoleArn: props.zone.writerRoleArn,
      physicalResourceId: cr.PhysicalResourceId.of(`${props.type}-${props.name}`),
      // Deleting a record that is already gone is not an error.
      ...(Action === 'DELETE' ? { ignoreErrorCodesMatching: 'InvalidChangeBatch' } : {}),
    });
    new cr.AwsCustomResource(this, 'Record', {
      onCreate: change('UPSERT'),
      onUpdate: change('UPSERT'),
      onDelete: change('DELETE'),
      policy: policy(props.zone.writerRoleArn),
      installLatestAwsSdk: false,
    });
  }
}
