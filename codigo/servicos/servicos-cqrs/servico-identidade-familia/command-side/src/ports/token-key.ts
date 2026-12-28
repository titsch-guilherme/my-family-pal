/** RSA key of the tokens of the MCP server of the members: only the issuer signs, and only the authorizer asks for the public half. */
export interface TokenSigner {
  /** RS256 signature of the text. */
  sign(text: string): Promise<Uint8Array>;
}

export interface TokenVerifier {
  isSigned(text: string, signature: Uint8Array): Promise<boolean>;
}
