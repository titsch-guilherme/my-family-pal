// Pure part of the provider (no SDK): Amplify's DNS records -> Route 53 record sets. Tested in test/waitlist.test.ts.

/** Hosted zone of every CloudFront distribution (alias targets). */
export const CLOUDFRONT_ZONE = 'Z2FDTNDATAQYW2';

const fqdn = (name, domain) => (name === '' ? domain : name.endsWith('.') ? name.slice(0, -1) : name.includes('.') ? name : `${name}.${domain}`);

/** `"<name> CNAME <value>"`, where the name is empty for the apex (" CNAME d123.cloudfront.net"). */
export const parseRecord = (record, domain) => {
  const parts = record.trim().split(/\s+/);
  const [name, type, value] = parts.length === 2 ? ['', ...parts] : parts;
  return { name: fqdn(name, domain), type, value: value.replace(/\.$/, '') };
};

/** Record sets for the association: the certificate validation CNAME, an alias A for the apex, CNAMEs for the rest. */
export const recordSets = (association, domain) => {
  const sets = [];
  const verification = association.certificate?.certificateVerificationDNSRecord ?? association.certificateVerificationDNSRecord;
  if (verification) {
    const r = parseRecord(verification, domain);
    sets.push({ Name: r.name, Type: 'CNAME', TTL: 300, ResourceRecords: [{ Value: r.value }] });
  }
  for (const sub of association.subDomains ?? []) {
    if (!sub.dnsRecord) continue;
    const r = parseRecord(sub.dnsRecord, domain);
    if (r.name === domain) sets.push({ Name: r.name, Type: 'A', AliasTarget: { DNSName: r.value, HostedZoneId: CLOUDFRONT_ZONE, EvaluateTargetHealth: false } });
    else sets.push({ Name: r.name, Type: 'CNAME', TTL: 300, ResourceRecords: [{ Value: r.value }] });
  }
  return sets;
};

