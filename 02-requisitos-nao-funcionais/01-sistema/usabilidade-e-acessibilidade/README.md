---
id: RNF-USAB
status: aprovado
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README, 05-design]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# usabilidade-e-acessibilidade

## Descrição

O produto é usado por famílias inteiras, incluindo pessoas idosas e dependentes, em celular, tablet, dobrável e web. Acessibilidade é requisito, não extra. O design system (`05-design/design-system`) concretiza estes requisitos em tokens e componentes. Suporte a dark mode, foldables e tablets é decisão da iteração 4.

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-USAB-001 | Conformidade WCAG 2.2 nível AA em web e equivalentes mobile | Violações AA | 0 violações AA conhecidas nas jornadas principais (login, convite, membros, cardápio, assistente) | axe/Lighthouse na CI (web); mobile e leitores de tela: auditoria local com emulador/simulador/dispositivo e evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) | todos os clientes | proposto |
| RNF-USAB-002 | Contraste suficiente em claro e escuro | Razão de contraste | Texto >= 4,5:1; texto grande e componentes de UI >= 3:1, em ambos os temas | Validação de tokens no design system | clientes | proposto |
| RNF-USAB-003 | Dark mode suportado e seguindo o sistema | Cobertura | 100% das telas com tema claro e escuro; segue o tema do SO com opção manual | Testes de screenshot por tema | clientes | proposto |
| RNF-USAB-004 | Alvos de toque mínimos | Tamanho | >= 48 dp no Android e >= 44 pt no iOS; web >= 44x44 CSS px em mobile (WCAG 2.2 exige 24x24 no mínimo) | Lint de acessibilidade; revisão de design | clientes | proposto |
| RNF-USAB-005 | Escala de fonte do sistema respeitada | Escala suportada | Android: até 200% (fontScale); iOS: Dynamic Type até categorias de acessibilidade (AX5); web: zoom 200% e reflow a 320 px sem perda | Testes de UI com escala máxima | clientes | proposto |
| RNF-USAB-006 | Leitores de tela | Cobertura | Rótulos, papéis e ordem de foco corretos; TalkBack, VoiceOver e NVDA/VoiceOver macOS nas jornadas principais | Auditoria manual local por release (TalkBack e VoiceOver em emulador/simulador/dispositivo), evidência anexada ao PR/release ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)) | clientes | proposto |
| RNF-USAB-007 | Layout adaptativo para tablets e foldables | Classes de tamanho | Layouts específicos para Medium/Expanded (Android) e iPad; continuidade de estado ao dobrar/desdobrar; suporte a postura de mesa | Local: testes por window size class e revisão em emulador/simulador/dispositivo, evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)) | app-android, app-ios | proposto |
| RNF-USAB-008 | Movimento reduzido e sem dependência só de cor | Respeito às preferências | Respeita `prefers-reduced-motion`/Reduzir Movimento; informação nunca só por cor | Teste manual | clientes | proposto |
| RNF-USAB-009 | Navegação por teclado e foco visível em web | Cobertura | 100% das ações por teclado; indicador de foco visível | axe; teste manual | web-app, web-admin-app, landing-page | proposto |
| RNF-USAB-010 | Eficiência nas tarefas principais | Passos/tempo | Aceitar convite em <= 3 telas; registrar peso em <= 3 toques; teste com usuários: >= 90% concluem sem ajuda | Testes de usabilidade com 5 famílias por release principal | apps, web | proposto |
| RNF-USAB-011 | Linguagem clara e mensagens de erro úteis | Padrão | Texto simples no idioma do usuário (en-US ou pt-BR); erro indica causa e ação; sem códigos técnicos para o usuário | Revisão de conteúdo | clientes | proposto |
| RNF-USAB-012 | Assistente acessível | Alternativas | Chat operável por leitor de tela, com alternativa a voz e texto; confirmação de ações sensíveis acessível | Auditoria manual | clientes, api-agente | proposto |
| RNF-USAB-013 | Teclado e rodapé nunca escondem o que está em uso | Sobreposição com o teclado aberto | 0 px do campo em edição e da ação principal cobertos pelo teclado ou pelo rodapé, em todas as telas com campo; toda folha inferior fecha com o gesto de arrastar do sistema. Verificado na altura do menor aparelho suportado e com fonte em 200% | Teste de interface por plataforma nos componentes Sheet e ActionDock, com teclado aberto, e captura de cada tela com campo | app-android, app-ios, web-app | proposto |
| RNF-USAB-014 | Marcar uma tarefa é fácil para qualquer pessoa da casa | Toques, tamanho do alvo e leitura | 1 toque a partir do quadro; alvo >= 48 dp / 44 pt; o leitor de tela diz título, de quem é e estado; estado nunca só por cor | Teste de interface e de acessibilidade por plataforma | app-android, app-ios, web-app | proposto |
| RNF-USAB-015 | A apresentação do app não atrapalha quem quer usar | Toques, duração e repetição | Pular em 1 toque a partir de qualquer página; no máximo 1 página por módulo e 1 minuto de leitura no total; cada animação <= 1,2 s e sem bloquear as ações; 0 páginas repetidas no mesmo aparelho sem novidade | Teste de interface por plataforma e conferência dos textos no artefato `apresentacoes` | app-android, app-ios, web-app | proposto |

## Cenários de qualidade

### Cenário 1: fonte máxima em iPhone
- Fonte: usuário com Dynamic Type em AX5.
- Resposta: texto legível, sem truncar ações críticas; rolagem quando necessário.
- Medida: RNF-USAB-005.

### Cenário 2: dobrável aberto
- Fonte: usuário abre um dobrável durante o uso.
- Resposta: layout em painéis (lista + detalhe) com estado preservado.
- Medida: RNF-USAB-007.

## Estratégia de verificação

Lint e testes automatizados de acessibilidade no CI, validação de contraste dos tokens, auditoria manual com leitores de tela a cada release principal, testes de usabilidade periódicos. Resultado em `06-qualidade`.

## Componentes afetados

Todos os clientes; `api-agente` para respostas acessíveis. Requisitos por plataforma em [`app-android`](../../02-por-componente/app-android/README.md), [`app-ios`](../../02-por-componente/app-ios/README.md) e web.

## Perguntas em aberto

- Haverá auditoria externa de acessibilidade?
- Interface por voz com o assistente é meta do MVP?
- Conformidade a EAA/outras normas é necessária?
