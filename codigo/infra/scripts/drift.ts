// What counts as drift in the weekly check (DEC-2463). CloudFormation compares texts, so a value that AWS gives back in
// another form is always a difference, and a check that always fails hides the ones that are real. Each form is known here by
// type, property and value: the same property with any other value is still drift.
export interface PropertyDifference {
  readonly PropertyPath: string;
  readonly ExpectedValue: string;
  readonly ActualValue: string;
}

export interface ResourceDrift {
  readonly LogicalResourceId: string;
  readonly ResourceType: string;
  readonly StackResourceDriftStatus: string;
  readonly PropertyDifferences?: readonly PropertyDifference[];
}

type SameValue = (expected: string, actual: string) => boolean;

/** An empty text that AWS keeps as no value. */
const emptyIsNone: SameValue = (expected, actual) => expected === '' && actual === 'null';

/** Our own YAML (`amplifyCustomHeaders`), which Amplify gives back as JSON. A line out of its form is a difference. */
const headersOfYaml = (yaml: string): string | undefined => {
  const lines = yaml.split('\n').filter((line) => line.trim() !== '');
  if (lines.shift() !== 'customHeaders:') return undefined;
  const patterns: { pattern: string; headers: { key: string; value: string }[] }[] = [];
  let key: string | undefined;
  for (const line of lines) {
    const pattern = /^ {2}- pattern: '(.*)'$/.exec(line)?.[1];
    const headerKey = /^ {6}- key: (\S+)$/.exec(line)?.[1];
    const value = /^ {8}value: (".*")$/.exec(line)?.[1];
    if (pattern !== undefined) patterns.push({ pattern, headers: [] });
    else if (headerKey !== undefined) key = headerKey;
    else if (value !== undefined && key !== undefined && patterns.length > 0) {
      patterns.at(-1)!.headers.push({ key, value: JSON.parse(value) as string });
      key = undefined;
    } else if (line !== '    headers:') return undefined;
  }
  return JSON.stringify(patterns);
};

const sameHeaders: SameValue = (expected, actual) => {
  try {
    const parsed = JSON.parse(actual) as { pattern: string; headers: { key: string; value: string }[] }[];
    return headersOfYaml(expected) === JSON.stringify(parsed.map(({ pattern, headers }) => ({ pattern, headers: headers.map(({ key, value }) => ({ key, value })) })));
  } catch {
    return false;
  }
};

const FORMS: readonly { readonly type: string; readonly path: RegExp; readonly same: SameValue }[] = [
  { type: 'AWS::ApiGatewayV2::Stage', path: /^\/AccessLogSettings\/DestinationArn$/, same: (expected, actual) => expected === `${actual}:*` },
  { type: 'AWS::Amplify::App', path: /^\/CustomHeaders$/, same: sameHeaders },
  { type: 'AWS::Amplify::Domain', path: /^\/SubDomainSettings\/\d+\/Prefix$/, same: emptyIsNone },
  { type: 'AWS::Events::Archive', path: /^\/KmsKeyIdentifier$/, same: emptyIsNone },
];

const isOnlyForm = (type: string, { PropertyPath, ExpectedValue, ActualValue }: PropertyDifference): boolean =>
  FORMS.some((form) => form.type === type && form.path.test(PropertyPath) && form.same(ExpectedValue, ActualValue));

export interface RealDrift {
  readonly id: string;
  readonly type: string;
  /** Paths of the properties, or `deleted`. Never the values: the repository is public, and so is the log. */
  readonly what: readonly string[];
}

/** The resources that are not as the template says. */
export const realDrift = (drifts: readonly ResourceDrift[]): RealDrift[] =>
  drifts.flatMap(({ LogicalResourceId: id, ResourceType: type, StackResourceDriftStatus: status, PropertyDifferences: differences = [] }) => {
    if (status === 'DELETED') return [{ id, type, what: ['deleted'] }];
    if (status !== 'MODIFIED') return [];
    const real = differences.filter((difference) => !isOnlyForm(type, difference));
    // Modified with no property to show is something this check does not know.
    return differences.length > 0 && real.length === 0 ? [] : [{ id, type, what: real.map(({ PropertyPath }) => PropertyPath) }];
  });

/** `UNKNOWN` is a resource that CloudFormation tried to compare and could not, as when the role may not read it. */
const COMPARED: ReadonlySet<string> = new Set(['IN_SYNC', 'MODIFIED', 'DELETED']);

/** How many resources of each type CloudFormation did not compare, the most common first. */
export const uncheckedTypes = (resources: readonly { readonly LogicalResourceId: string; readonly ResourceType: string }[], drifts: readonly ResourceDrift[]): [string, number][] => {
  const checked = new Set(drifts.filter(({ StackResourceDriftStatus }) => COMPARED.has(StackResourceDriftStatus)).map(({ LogicalResourceId }) => LogicalResourceId));
  const counts = new Map<string, number>();
  for (const { LogicalResourceId, ResourceType } of resources) if (!checked.has(LogicalResourceId)) counts.set(ResourceType, (counts.get(ResourceType) ?? 0) + 1);
  return [...counts].toSorted(([a, x], [b, y]) => y - x || a.localeCompare(b));
};
