---
id: FL-IDF-SOBRE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-25
---

# fluxos — sobre-o-app

### FL-IDF-SOBRE-01 — Abrir a tela Sobre o app

- Ator principal: qualquer membro que vê a tela Família.
- Requisitos: RF-IDF-SOBRE-001, -002.
- Pré-condições: sessão válida; termos vigentes aceitos (`RF-IDF-AUTH-011`).

**Caminho feliz**
1. Na tela Família, a pessoa toca em "Sobre o app", no fim da lista.
2. O app mostra a tela Sobre o app com a versão e os quatro itens.
3. Voltar leva à tela Família.

**Caminhos alternativos**
- A1 — no passo 1, em telas grandes (lista e detalhe lado a lado): a tela Sobre o app ocupa o detalhe; a lista continua visível.

### FL-IDF-SOBRE-02 — Reler os Termos de Uso ou a Política de Privacidade

- Ator principal: qualquer membro.
- Requisitos: RF-IDF-SOBRE-003.

**Caminho feliz**
1. Na tela Sobre o app, a pessoa vê a versão e a data que aceitou em cada documento.
2. Ela toca em "Termos de Uso" (ou "Política de Privacidade").
3. O app abre a página pública do mesmo ambiente, no idioma do app, no navegador do sistema.
4. Ao fechar o navegador, a pessoa volta à tela Sobre o app.

**Erros**
- E1 — no passo 2, sem conexão: o navegador não abre e o app mostra o aviso de ação indisponível sem conexão (`RF-APP-DADOS-004`).

### FL-IDF-SOBRE-03 — Consultar licenças e atribuições

- Ator principal: qualquer membro.
- Requisitos: RF-IDF-SOBRE-004, -005.

**Caminho feliz**
1. Na tela Sobre o app, a pessoa toca em "Licenças e atribuições".
2. O app mostra "Dados e conteúdo" (Open Food Facts, USDA FoodData Central) e "Bibliotecas de código aberto".
3. Ela toca numa biblioteca e lê o texto completo da licença.
4. Voltar leva à lista.

**Caminhos alternativos**
- A1 — no passo 2, ela toca em "Ver a fonte" ou "Ver a licença" de uma fonte de dados: a página abre no navegador do sistema; sem conexão, vale E1 do `FL-IDF-SOBRE-02`.
- A2 — no passo 2, ela toca em "Baixar os dados", no cartão do Open Food Facts: o navegador do sistema baixa o arquivo da cópia aberta (`RN-IDF-SOBRE-009`); sem conexão, vale E1 do `FL-IDF-SOBRE-02`.

### FL-IDF-SOBRE-04 — Tirar uma dúvida nas perguntas frequentes

- Ator principal: qualquer membro.
- Requisitos: RF-IDF-SOBRE-006.

**Caminho feliz**
1. Na tela Sobre o app, a pessoa toca em "Perguntas frequentes".
2. O app mostra as perguntas por assunto, todas fechadas.
3. Ela toca numa pergunta e lê a resposta.

**Caminhos alternativos**
- A1 — no passo 3, a resposta não basta **(decidido em 2026-12-13, IDF-P-19)**: no fim da lista, "Pergunte ao assistente" abre o Assistente; "Escreva para support@my-family-pal.com" abre o app de e-mail.
