// Formato do config.json de runtime. Gerado pelo IaC por ambiente (ADR-0004); sem segredos.

export type FlagValue = boolean | number | string;

export interface CognitoAuthConfig {
  readonly mode: 'cognito';
  /** Ex.: `https://auth.my-family-pal.com`. */
  readonly domain: string;
  /** App client público do app (ADR-0015), ex.: id do client `web-app`. */
  readonly clientId: string;
  /** Caminho de callback relativo à origem, ex.: `/app/auth/callback`. */
  readonly redirectPath: string;
  /** Caminho para onde o logout volta, ex.: `/app/`. */
  readonly logoutPath: string;
  readonly scopes: readonly string[];
  /** `Google` para ir direto ao Google no managed login. */
  readonly identityProvider?: string;
}

/** Só local/dev: sessão falsa. Proibido em `prod`. */
export interface DevAuthConfig {
  readonly mode: 'dev';
}

export type AuthConfig = CognitoAuthConfig | DevAuthConfig;

export interface TelemetryConfig {
  /** `console` em local/dev; `rum` quando o app monitor do CloudWatch RUM existir; `none` desliga. */
  readonly sink: 'none' | 'console' | 'rum';
  /** Fração de sessões amostradas (0–1). */
  readonly sampleRate: number;
  /** Parâmetros do app monitor (ADR-0012), quando `sink = rum`. */
  readonly rum?: {
    readonly applicationId: string;
    readonly region: string;
    readonly identityPoolId?: string;
    readonly endpoint?: string;
  };
}

export interface RuntimeConfig {
  /** `dev`, `prod` (e futuros `test`, `performance-test`); `local` na máquina do dev. */
  readonly environment: string;
  /** Origem das rotas `/api/*`. `''` = mesma origem (padrão em dev/prod). */
  readonly apiBaseUrl: string;
  /** Origem das rotas `/agent/*`. `''` = mesma origem. */
  readonly agentBaseUrl: string;
  readonly auth: AuthConfig;
  /** id do módulo → URL do `mf-manifest.json` do remote (só o web-app usa). */
  readonly remotes: Readonly<Record<string, string>>;
  /** Valores iniciais de flags (o valor vivo vem de `/api/flags`, ADR-0013). */
  readonly flags: Readonly<Record<string, FlagValue>>;
  readonly telemetry: TelemetryConfig;
}
