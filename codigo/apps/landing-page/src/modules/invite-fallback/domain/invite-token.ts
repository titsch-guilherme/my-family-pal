// O token do convite é segredo de uso único (ADR-0023). Aqui só se valida o FORMATO, para não chamar a API
// com lixo; a validade real (expirado, usado, cancelado, inexistente) é decidida pelo serviço.
// Premissa (ver README do app): token opaco URL-safe, 16 a 128 caracteres de [A-Za-z0-9_-].

declare const inviteTokenBrand: unique symbol;
export type InviteToken = string & { readonly [inviteTokenBrand]: true };

const INVITE_TOKEN_FORMAT = /^[A-Za-z0-9_-]{16,128}$/;

export function parseInviteToken(raw: string | null | undefined): InviteToken | null {
  if (raw === null || raw === undefined) return null;
  return INVITE_TOKEN_FORMAT.test(raw) ? (raw as InviteToken) : null;
}
