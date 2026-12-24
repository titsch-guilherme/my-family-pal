// Build-time guard of the Lambda bundles (ADR-0067): no in-memory adapter, sample data or local composition may reach
// a bundle that goes to AWS. Every `scripts/build.ts` passes its esbuild result (with `metafile: true`) here; a match
// fails the build before anything is zipped. `codigo/infra/scripts/verificar-sem-mock.ts` checks the output again.
/** The part of esbuild's `BuildResult` the guard reads (structural: this folder has no dependencies of its own). */
interface WithMetafile {
  readonly metafile?: { readonly inputs: Readonly<Record<string, unknown>> } | undefined;
}

/** Source paths that only the local composition (server.ts, `main/local.ts`) and the tests may load. */
export const LOCAL_ONLY_SOURCES: readonly RegExp[] = [
  /\/adapters\/outbound\/memory\//,
  /\/src\/main\/local\.ts$/,
  /\/src\/main\/server\.ts$/,
  /sample-family/,
  /\/seed\//,
  /(service|admin)-kit\/src\/local\//,
  /\/fake[^/]*\.ts$/i,
];

export const localOnlyInputs = (inputs: readonly string[]): string[] =>
  inputs.filter((input) => LOCAL_ONLY_SOURCES.some((pattern) => pattern.test(input.replaceAll('\\', '/'))));

export const assertNoLocalCode = <T extends WithMetafile>(result: T): T => {
  if (!result.metafile) throw new Error('lambda-guard: build without metafile (pass `metafile: true`).');
  const offending = localOnlyInputs(Object.keys(result.metafile.inputs));
  if (offending.length > 0) {
    throw new Error(
      `Lambda bundle would carry local-only code (ADR-0067):\n  ${offending.join('\n  ')}\n` +
        'Import in-memory adapters, sample data and the `local` subpath of the kits only from src/main/local.ts.',
    );
  }
  return result;
};
