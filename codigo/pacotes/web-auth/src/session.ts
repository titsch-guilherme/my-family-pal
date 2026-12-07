// Porta de sessão consumida pelos apps (e, estruturalmente, por @mfp/web-networking como AccessTokenSource).

export interface SessionUser {
  /** `sub` do Cognito (identidade técnica). Não é enviado à telemetria. */
  readonly subject: string;
  readonly name?: string;
  readonly email?: string;
  readonly pictureUrl?: string;
}

export interface Session {
  /** Access token (JWT). Só em memória (ver 03-arquitetura/01-sistema/05-seguranca-e-autenticacao). */
  readonly accessToken: string;
  /** Instante de expiração do access token (epoch ms). */
  readonly expiresAt: number;
  readonly user: SessionUser;
}

/** `unknown` até `initialize()` terminar (ex.: tentando restaurar a sessão). */
export type SessionStatus = 'unknown' | 'anonymous' | 'authenticated';

export interface SessionSnapshot {
  readonly status: SessionStatus;
  readonly session: Session | null;
}

export interface SignInOptions {
  /** Caminho do app para onde voltar após o login (relativo à base, ex.: `/invite/abc`). */
  readonly returnTo?: string;
}

export interface SessionProvider {
  /** Estado atual (estável entre chamadas enquanto nada mudar — compatível com useSyncExternalStore). */
  getSnapshot(): SessionSnapshot;
  subscribe(listener: () => void): () => void;
  /** Restaura a sessão, se possível. Idempotente. */
  initialize(): Promise<void>;
  /** Token válido para `Authorization: Bearer`, renovando se estiver perto de expirar; `null` se anônimo. */
  getAccessToken(): Promise<string | null>;
  /** Inicia o login (no Cognito: redireciona para o managed login com Google). */
  signIn(options?: SignInOptions): Promise<void>;
  /** Conclui o login a partir da URL de callback (`/app/auth/callback?code&state`). */
  handleRedirectCallback(url: string): Promise<{ readonly returnTo: string }>;
  signOut(): Promise<void>;
}

export const ANONYMOUS: SessionSnapshot = Object.freeze({ status: 'anonymous', session: null });
export const UNKNOWN: SessionSnapshot = Object.freeze({ status: 'unknown', session: null });
