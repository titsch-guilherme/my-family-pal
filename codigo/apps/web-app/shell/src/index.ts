// Asynchronous bootstrap (Module Federation pattern): the dynamic import gives the MF runtime the chance to
// negotiate the shared ones (react, react-router, @mfp/*) before any code that uses them.
void import('./bootstrap.tsx');
