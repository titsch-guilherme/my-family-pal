// Shape of a text catalog: the pt-BR object `as const` with its literal strings widened, so en-US must have the
// same keys, the same function parameters and the same list lengths.
export type Catalog<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Catalog<R>
    : T extends readonly unknown[]
      ? { readonly [I in keyof T]: Catalog<T[I]> }
      : { readonly [K in keyof T]: Catalog<T[K]> };
