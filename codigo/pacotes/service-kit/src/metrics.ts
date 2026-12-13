// Custom metrics in CloudWatch Embedded Metric Format (ADR-0011, padroes-obrigatorios §3 and §6). EMF is the
// contract: one JSON line on stdout that CloudWatch Logs turns into metrics, with no API call and no SDK (the format
// is the one Powertools Metrics writes). Cardinality rule: only the dimensions below, each from a small fixed set;
// never user, family, e-mail or free text.

/** Every dimension a metric may carry. Adding one here is an architecture decision (ADR-0011), not a code detail. */
export const METRIC_DIMENSIONS = ['operation', 'outcome', 'reason', 'projection', 'tool', 'channel', 'model', 'kind'] as const;
export type MetricDimension = (typeof METRIC_DIMENSIONS)[number];
export type MetricDimensions = Partial<Readonly<Record<MetricDimension, string>>>;
export type MetricUnit = 'Count' | 'Seconds' | 'Milliseconds' | 'Bytes' | 'None';

export interface Metrics {
  /** Counter (`CommandAccepted`, `ToolCall`, ...). */
  count(name: string, dimensions?: MetricDimensions, value?: number): void;
  /** Measurement with a unit (`ProjectionLagSeconds`, `AssistantTurnDurationMs`, ...). */
  record(name: string, value: number, unit: MetricUnit, dimensions?: MetricDimensions): void;
}

export interface MetricsConfig {
  readonly service: string;
  readonly env: string;
  /** Default `MyFamilyPal/<service>`. */
  readonly namespace?: string;
  /** Destination of the EMF lines (tests); stdout by default. */
  readonly stream?: { write(line: string): void };
  /** Default: on inside Lambda (where CloudWatch reads stdout) or when a stream is given; off elsewhere. */
  readonly enabled?: boolean;
  readonly now?: () => number;
}

const METRIC_NAME = /^[A-Za-z][A-Za-z0-9]{0,254}$/;
/** Dimension values are codes (`CreateFamily`, `validation-failed`), never text: anything else is folded to `other`. */
const DIMENSION_VALUE = /^[A-Za-z0-9_.:-]{1,64}$/;
const ALLOWED = new Set<string>(METRIC_DIMENSIONS);

export const noopMetrics: Metrics = Object.freeze({ count() {}, record() {} });

const dimensionsOf = (dimensions: MetricDimensions | undefined): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(dimensions ?? {})) {
    if (value === undefined) continue;
    if (!ALLOWED.has(key)) throw new Error(`Metric dimension "${key}" is not allowed (ADR-0011 cardinality rule).`);
    out[key] = DIMENSION_VALUE.test(value) ? value : 'other';
  }
  return out;
};

export const createMetrics = (config: MetricsConfig): Metrics => {
  const enabled = config.enabled ?? (Boolean(config.stream) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME));
  if (!enabled) return noopMetrics;
  const namespace = config.namespace ?? `MyFamilyPal/${config.service}`;
  const write = config.stream ? (line: string) => config.stream?.write(line) : (line: string) => void process.stdout.write(line);
  const now = config.now ?? Date.now;

  const emit = (name: string, value: number, unit: MetricUnit, dimensions: MetricDimensions | undefined): void => {
    if (!METRIC_NAME.test(name)) throw new Error(`Invalid metric name "${name}".`);
    if (!Number.isFinite(value)) return;
    const dims = dimensionsOf(dimensions);
    const document = {
      _aws: {
        Timestamp: now(),
        CloudWatchMetrics: [
          { Namespace: namespace, Dimensions: [['service', 'env', ...Object.keys(dims)]], Metrics: [{ Name: name, Unit: unit }] },
        ],
      },
      service: config.service,
      env: config.env,
      ...dims,
      [name]: value,
    };
    try {
      write(`${JSON.stringify(document)}\n`);
    } catch {
      // Telemetry never breaks a request.
    }
  };

  return {
    count: (name, dimensions, value = 1) => emit(name, value, 'Count', dimensions),
    record: (name, value, unit, dimensions) => emit(name, value, unit, dimensions),
  };
};
