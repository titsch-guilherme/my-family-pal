export declare const CLOUDFRONT_ZONE: string;
export interface DomainAssociationLike {
  readonly certificate?: { readonly certificateVerificationDNSRecord?: string };
  readonly certificateVerificationDNSRecord?: string;
  readonly subDomains?: ReadonlyArray<{ readonly dnsRecord?: string; readonly prefix?: string }>;
}
export declare const parseRecord: (record: string, domain: string) => { name: string; type: string; value: string };
export declare const recordSets: (association: DomainAssociationLike, domain: string) => Array<Record<string, unknown>>;
