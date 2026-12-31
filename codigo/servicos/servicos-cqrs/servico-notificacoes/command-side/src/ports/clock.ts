export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  /** Time-ordered id (ULID). */
  next(): string;
}
