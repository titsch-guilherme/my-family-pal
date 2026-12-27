---
id: FL-LND-LEGAL
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal]
afeta: [landing-page, web-app, app-android, app-ios]
atualizado: 2026-12-08
---

# fluxos — conteudo-legal

### FL-LND-LEGAL-01 — Ler um texto legal

- Ator principal: visitante ou usuário.
- Requisitos: RF-LND-LEGAL-001, RF-LND-LEGAL-002, RF-LND-LEGAL-003.
- Pré-condições: nenhuma.
- Gatilho: toca em "Política de privacidade" ou "Termos de uso" no rodapé da landing, no aceite do primeiro acesso, no aviso ao marcar "É dependente" ou na ficha da loja.

**Caminho feliz**
1. A página do texto abre no domínio do ambiente de origem (prod ou dev), no idioma da origem (ou no idioma escolhido na landing).
2. A pessoa vê versão, data de vigência e índice.
3. A pessoa lê ou vai direto a uma seção pelo índice.

**Caminhos alternativos**
- A1: no passo 1, o link traz uma âncora (ex.: `#dependents`): a página abre nessa seção.
- A2: no passo 2, a pessoa troca o idioma: o mesmo texto, na mesma versão, abre no outro idioma.
- A3: a pessoa veio do app: depois de ler, volta ao app pelo navegador do sistema; a landing não interfere no aceite.

**Erros**
- Nenhum específico: página estática.

**Pós-condições**
- Nada é registrado pela landing. O aceite, quando houver, é registrado pelo app (`RF-IDF-AUTH-011`).

### FL-LND-LEGAL-02 — Pedir a exclusão da conta pela página pública

- Ator principal: usuário existente (com ou sem o app instalado).
- Requisitos: RF-LND-LEGAL-004, RF-IDF-AUTH-010.
- Pré-condições: nenhuma.
- Gatilho: abre `/delete-account/` pela ficha da loja, pelo rodapé ou pelas perguntas frequentes.

**Caminho feliz**
1. A página explica o passo a passo no app e no navegador e o que é excluído.
2. A pessoa toca em "Excluir pelo navegador".
3. O `web-app` abre em `/app/` e a pessoa entra com o Google ou com e-mail e senha.
4. A pessoa segue Perfil, "Excluir conta", reautentica e confirma (`FL-IDF-AUTH-05`, `RF-IDF-AUTH-010`).

**Caminhos alternativos**
- A1: no passo 2, a pessoa tem o app instalado e prefere excluir por lá: segue o passo a passo no app.
- A2: no passo 1, a pessoa quer remover o perfil de um filho: a página orienta o caminho da tela Família (`RF-IDF-FAMILIA-007`).
- A3: no passo 3, a pessoa não consegue mais entrar na conta: escreve para o contato público `support@my-family-pal.com` (decidido em 2026-12-08, LND-P-03, PQ-234).

**Erros**
- E1: no passo 3, o `web-app` está indisponível: o erro é tratado pelo `web-app`; a página da landing continua disponível com o passo a passo.

**Pós-condições**
- A exclusão, quando concluída, foi feita pelo fluxo autenticado; a landing não guardou nenhum dado.
