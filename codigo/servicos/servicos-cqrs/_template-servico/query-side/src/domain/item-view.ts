/** Projeção de leitura de um item (tabela `-read`, ADR-0020). Derivada de eventos; nunca escrita por commands. */
export interface ItemView {
  readonly itemId: string;
  readonly familyId: string;
  readonly name: string;
  readonly quantity: number;
  readonly createdAt: string;
  /** Versão do agregado já refletida: base da idempotência/ordem do projetor e de `asOfVersion`. */
  readonly version: number;
  readonly lastEventId: string;
}

export interface ItemPage {
  readonly items: ReadonlyArray<ItemView>;
  readonly nextToken?: string;
}
