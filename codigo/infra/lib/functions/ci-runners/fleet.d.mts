export interface Machine {
  readonly InstanceId?: string;
  readonly LaunchTime: string | Date;
  readonly Tags?: readonly { readonly Key?: string; readonly Value?: string }[];
}
export interface Job {
  readonly status: string;
  readonly labels: readonly string[];
}
export declare const BOOT_MINUTES: number;
export declare const MAX_AGE_MINUTES: number;
export declare const NO_CAPACITY: ReadonlySet<string>;
export declare const watched: (
  run: { readonly path: string; readonly head_repository?: { readonly full_name: string } | null },
  options: { readonly repository: string; readonly workflows: readonly string[] },
) => boolean;
export declare const wantedJobs: (
  run: { readonly head_repository?: { readonly full_name: string } | null },
  jobs: readonly Job[],
  options: { readonly repository: string; readonly label: string },
) => Job[];
export declare const stuck: <T extends Machine>(instances: readonly T[], now: number) => T[];
export declare const missing: (state: { readonly queued: number; readonly instances: readonly Machine[]; readonly max: number; readonly now: number }) => number;
export interface Runner {
  readonly id: number;
  readonly name: string;
  readonly status: string;
  readonly busy: boolean;
}
export declare const unused: (runners: readonly Runner[], instances: readonly Machine[], name: string) => Runner[];
export declare const allowed: (state: { readonly max: number; readonly idle: number; readonly busy: boolean }) => number;
export declare const placements: (types: readonly string[], subnets: readonly string[]) => { spot: boolean; type: string; subnet: string }[];
export declare const userData: (options: { readonly jitConfig: string; readonly repository: string }) => string;
