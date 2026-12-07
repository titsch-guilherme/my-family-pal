// Bootstrap assíncrono (padrão Module Federation): o import dinâmico dá ao runtime do MF a chance de
// negociar os compartilhados (react, react-router, @mfp/*) antes de qualquer código que os use.
void import('./bootstrap.tsx');
