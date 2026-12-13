// `mfp-shared-dns` (mfp-shared): the apex zone `my-family-pal.com` (07-devops/dominio-e-dns, dominio-e-roteamento.md),
// the NS records that delegate the environment sub-zones, CAA limited to Amazon's CA, and the role prod uses to write
// its records in the apex (ADR-0003: prod lives on the apex itself).
// Creating the zone changes nothing on the Internet: the registrar (GoDaddy) keeps answering until its name servers are
// switched to the ones of this zone, a separate step that needs the owner's approval (`gddy domain nameserver set`,
// with `--dry-run` first) and the copy of any record still kept at the registrar.
import { CfnOutput, Duration, Fn, RemovalPolicy, Stack, Validations, type StackProps } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as route53 from 'aws-cdk-lib/aws-route53';
import type { Construct } from 'constructs';
import type { OrgConfig } from '../../envs/_org-schema.ts';

export class SharedDnsStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    const zone = new route53.PublicHostedZone(this, 'Apex', {
      zoneName: config.dns.apex,
      comment: 'My Family Pal apex (prod) and delegations of the environment sub-zones',
    });
    zone.applyRemovalPolicy(RemovalPolicy.RETAIN);

    for (const [sub, nameServers] of Object.entries(config.dns.delegations)) {
      new route53.NsRecord(this, `Delegation-${sub}`, {
        zone,
        recordName: sub,
        values: [...nameServers],
        ttl: Duration.days(2),
      });
    }

    new route53.CaaRecord(this, 'Caa', {
      zone,
      values: [
        { flag: 0, tag: route53.CaaTag.ISSUE, value: 'amazon.com' },
        { flag: 0, tag: route53.CaaTag.ISSUEWILD, value: 'amazon.com' },
      ],
    });

    // The domain receives no e-mail: a null MX (RFC 7505). It sends only the waitlist emails through SES (ADR-0037 §2),
    // signed with Easy DKIM (`d=my-family-pal.com`, aligned with the From under `adkim=s`); the envelope sender stays
    // SES's own domain, so the apex SPF still authorizes no one and DMARC passes on DKIM. The apex TXT is a single record
    // set, so any other apex TXT (site verification, for instance) goes into this same record.
    new route53.MxRecord(this, 'NullMx', { zone, values: [{ priority: 0, hostName: '.' }] });
    new route53.TxtRecord(this, 'Spf', { zone, values: ['v=spf1 -all'] });
    new route53.TxtRecord(this, 'Dmarc', { zone, recordName: '_dmarc', values: ['v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s'] });

    const writer = new iam.Role(this, 'ProdDnsWriter', {
      roleName: 'mfp-dns-prod-writer',
      description: 'Lets the prod account write its records (apex, www, admin, auth, SES DKIM) in the apex zone.',
      assumedBy: new iam.AccountPrincipal(config.accounts.prod),
      maxSessionDuration: Duration.hours(1),
    });
    // Only the names prod owns: the apex, www, admin and auth (A, AAAA, CNAME) and the `_<token>` CNAMEs of ACM
    // certificate validation. The delegations of the environment sub-zones, CAA, MX, SPF and DMARC stay out of reach.
    const apex = config.dns.apex.toLowerCase();
    const prodNames = [apex, `www.${apex}`, `admin.${apex}`, `auth.${apex}`];
    writer.addToPolicy(
      new iam.PolicyStatement({ actions: ['route53:ListResourceRecordSets', 'route53:GetHostedZone'], resources: [zone.hostedZoneArn] }),
    );
    writer.addToPolicy(
      new iam.PolicyStatement({
        sid: 'ProdRecords',
        actions: ['route53:ChangeResourceRecordSets'],
        resources: [zone.hostedZoneArn],
        conditions: {
          'ForAllValues:StringEquals': {
            'route53:ChangeResourceRecordSetsNormalizedRecordNames': prodNames,
            'route53:ChangeResourceRecordSetsRecordTypes': ['A', 'AAAA', 'CNAME'],
          },
        },
      }),
    );
    writer.addToPolicy(
      new iam.PolicyStatement({
        sid: 'CertificateValidation',
        actions: ['route53:ChangeResourceRecordSets'],
        resources: [zone.hostedZoneArn],
        conditions: {
          'ForAllValues:StringLike': { 'route53:ChangeResourceRecordSetsNormalizedRecordNames': prodNames.map((name) => `_*.${name}`) },
          'ForAllValues:StringEquals': { 'route53:ChangeResourceRecordSetsRecordTypes': ['CNAME'] },
        },
      }),
    );
    // Easy DKIM of the SES identity of the apex (ADR-0037 §2): three `<token>._domainkey` CNAMEs whose tokens SES
    // generates in the prod account.
    writer.addToPolicy(
      new iam.PolicyStatement({
        sid: 'SesDkim',
        actions: ['route53:ChangeResourceRecordSets'],
        resources: [zone.hostedZoneArn],
        conditions: {
          'ForAllValues:StringLike': { 'route53:ChangeResourceRecordSetsNormalizedRecordNames': [`*._domainkey.${apex}`] },
          'ForAllValues:StringEquals': { 'route53:ChangeResourceRecordSetsRecordTypes': ['CNAME'] },
        },
      }),
    );
    writer.addToPolicy(new iam.PolicyStatement({ actions: ['route53:GetChange', 'route53:ListHostedZonesByName'], resources: ['*'] }));

    Validations.of(writer).acknowledge({ id: 'AwsSolutions-IAM5', reason: 'route53:GetChange and ListHostedZonesByName have no resource scope.' });

    new CfnOutput(this, 'NameServers', { value: Fn.join(' ', zone.hostedZoneNameServers ?? []) });
  }
}
