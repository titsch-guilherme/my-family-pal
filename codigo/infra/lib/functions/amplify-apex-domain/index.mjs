// Custom domain of an Amplify app whose DNS zone is in another account (prod on the apex of `mfp-shared`, ADR-0003).
// `AWS::Amplify::Domain` only writes records in a zone of its own account, so this provider (CDK Provider framework:
// onEvent + isComplete) creates the domain association with an Amplify-managed certificate, then writes the
// certificate validation CNAME and the records of the names (apex and www, or admin) in the apex zone through `mfp-dns-prod-writer`, and completes
// when the domain is AVAILABLE. Deleting removes the association and its records. Uses the SDK of the Lambda runtime.
import { AmplifyClient, CreateDomainAssociationCommand, DeleteDomainAssociationCommand, GetDomainAssociationCommand, UpdateDomainAssociationCommand } from '@aws-sdk/client-amplify';
import { ChangeResourceRecordSetsCommand, ListHostedZonesByNameCommand, Route53Client } from '@aws-sdk/client-route-53';
import { AssumeRoleCommand, STSClient } from '@aws-sdk/client-sts';
import { recordSets } from './records.mjs';

const amplify = new AmplifyClient({});
const props = (event) => {
  const { AppId, DomainName, ZoneName, BranchName, Prefixes, WriterRoleArn } = event.ResourceProperties;
  return { appId: AppId, domain: DomainName, zone: ZoneName ?? DomainName, branch: BranchName, prefixes: Prefixes ?? [''], role: WriterRoleArn };
};

const route53 = async (role) => {
  const { Credentials: c } = await new STSClient({}).send(new AssumeRoleCommand({ RoleArn: role, RoleSessionName: 'mfp-amplify-domain' }));
  return new Route53Client({ credentials: { accessKeyId: c.AccessKeyId, secretAccessKey: c.SecretAccessKey, sessionToken: c.SessionToken } });
};

const zoneId = async (client, domain) => {
  const { HostedZones } = await client.send(new ListHostedZonesByNameCommand({ DNSName: domain, MaxItems: 1 }));
  const zone = HostedZones?.[0];
  if (!zone || zone.Name !== `${domain}.`) throw new Error(`Hosted zone ${domain} not found`);
  return zone.Id;
};

const change = async (role, zone, action, sets) => {
  if (sets.length === 0) return;
  const client = await route53(role);
  const HostedZoneId = await zoneId(client, zone);
  for (const set of sets) {
    try {
      await client.send(new ChangeResourceRecordSetsCommand({ HostedZoneId, ChangeBatch: { Changes: [{ Action: action, ResourceRecordSet: set }] } }));
    } catch (error) {
      if (action !== 'DELETE' || error?.name !== 'InvalidChangeBatch') throw error;
    }
  }
};

const get = async (appId, domain) => {
  try {
    return (await amplify.send(new GetDomainAssociationCommand({ appId, domainName: domain }))).domainAssociation;
  } catch (error) {
    if (error?.name === 'NotFoundException') return undefined;
    throw error;
  }
};

export const onEvent = async (event) => {
  const p = props(event);
  const PhysicalResourceId = `${p.appId}/${p.domain}`;
  if (event.RequestType === 'Delete') {
    const current = await get(p.appId, p.domain);
    if (current) {
      await change(p.role, p.zone, 'DELETE', recordSets(current, p.domain));
      await amplify.send(new DeleteDomainAssociationCommand({ appId: p.appId, domainName: p.domain }));
    }
    return { PhysicalResourceId };
  }
  const subDomainSettings = p.prefixes.map((prefix) => ({ prefix, branchName: p.branch }));
  const certificateSettings = { type: 'AMPLIFY_MANAGED' };
  if (await get(p.appId, p.domain)) {
    await amplify.send(new UpdateDomainAssociationCommand({ appId: p.appId, domainName: p.domain, subDomainSettings, certificateSettings }));
  } else {
    await amplify.send(new CreateDomainAssociationCommand({ appId: p.appId, domainName: p.domain, subDomainSettings, certificateSettings, enableAutoSubDomain: false }));
  }
  return { PhysicalResourceId };
};

export const isComplete = async (event) => {
  if (event.RequestType === 'Delete') return { IsComplete: true };
  const p = props(event);
  const current = await get(p.appId, p.domain);
  if (!current) throw new Error(`Domain association ${p.domain} disappeared`);
  if (current.domainStatus === 'FAILED') throw new Error(`Amplify domain ${p.domain} failed: ${current.statusReason ?? 'no reason'}`);
  // UPSERT is idempotent: the records are written as soon as Amplify shows them and kept while it verifies.
  await change(p.role, p.zone, 'UPSERT', recordSets(current, p.domain));
  console.log(JSON.stringify({ level: 'INFO', message: 'amplify domain status', domain: p.domain, status: current.domainStatus }));
  // The Provider framework only accepts `Data` together with `IsComplete: true`.
  return current.domainStatus === 'AVAILABLE' ? { IsComplete: true, Data: { Status: current.domainStatus } } : { IsComplete: false };
};
