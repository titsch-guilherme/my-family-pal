---
id: GOV-BACKLOG-REV-2026-12-13
status: registro
deriva_de: [01-requisitos-funcionais, 02-requisitos-nao-funcionais, 03-arquitetura/01-sistema/02-decisoes-adr, 06-qualidade/auditorias-de-desenvolvimento, 06-qualidade/validacoes, 10-revisoes-de-requisitos]
afeta: [08-governanca/backlog/README.md]
atualizado: 2026-12-13
---

# Situação dos requisitos e das decisões de arquitetura (2026-12-13)

Revisão geral de todos os RFs, RNFs e ADRs, classificados em **implementado**, **em progresso** ou **a fazer**, cruzando o código da `main` (`6ef3b2d2`), os PRs abertos (62, 64, 65, 66, 67 e 68), os relatórios da auditoria de desenvolvimento e os registros de validação. Fotografia datada: não decide nada; o que virou trabalho está nos épicos do [backlog](../README.md).

## Critérios

| Situação | RF | RNF e ADR |
|---|---|---|
| Implementado | veredito `completo` na auditoria de desenvolvimento do módulo (todos os cenários com teste passando nas plataformas do RF, capturas e aderência ao protótipo); vale também o módulo 03, completo no PR 68 | o mecanismo existe no código ou na IaC e está em uso em `dev` |
| Em progresso | veredito `parcial` ou adiamento de parte dos critérios; inclui o que só existe num PR aberto | parte do mecanismo existe, ou só num PR aberto, ou só em parte dos componentes |
| A fazer | `não iniciado`, adiado por inteiro ou sem código | só documentação, ou depende de componente que não existe |

Fontes por módulo: auditoria de 2026-12-12 (00), 2026-12-11 (01 e 06), 2026-12-13 do PR 68 (03) e do PR 67 (02); 04, 05 e 07 não têm auditoria (sem código). Os RNFs não têm registro de validação (`06-qualidade/validacoes/rnf/` está vazio), então a classificação deles vem da leitura do código e da IaC.

## Resumo

| | Total | Implementado | Em progresso | A fazer |
|---|---:|---:|---:|---:|
| RF | 286 | 103 | 63 | 120 |
| RNF | 219 | 60 | 89 | 70 |
| ADR | 50 | 26 | 16 | 7 (+1 rejeitado) |

### RF por módulo

| Módulo | Requisitos | RFs | Implementado | Em progresso | A fazer | Onde está |
|---|---|---:|---:|---:|---:|---|
| 00 Compartilhado (navegação e dados) | aprovado | 15 | 13 | 2 | 0 | main; gate de fechamento passou (DEC-042); 2 adiados |
| 01 Identidade e família | aprovado | 44 | 43 | 0 | 1 | main; gate de fechamento passou; PR 62 corrige bugs do teste manual |
| 02 Alimentação | aprovado | 71 | 0 | 17 | 54 | pacote carimbado; catálogo de alimentos no web no PR 67 (rascunho) |
| 03 Saúde e exercícios | aprovado | 47 | 47 | 0 | 0 | PR 68, gate de fechamento 47/47, aguarda merge |
| 04 Assistente | rascunho | 30 | 0 | 0 | 30 | requisitos em rascunho, rodada r01 aguardando |
| 05 Backoffice | rascunho | 23 | 0 | 2 | 21 | requisitos em rascunho; esqueleto do `web-admin-app` |
| 06 Landing page | aprovado | 42 | 0 | 42 | 0 | main; 40 registros a revalidar, gate não passa |
| 07 Início | aprovado | 14 | 0 | 0 | 14 | aprovado; espera os módulos 02 e 03 (DEC-020) |

### RNF por atributo ou componente

| Grupo | RNFs | Implementado | Em progresso | A fazer |
|---|---:|---:|---:|---:|
| compatibilidade | 8 | 3 | 4 | 1 |
| custos | 11 | 7 | 1 | 3 |
| desempenho | 9 | 0 | 1 | 8 |
| disponibilidade-e-resiliencia | 9 | 2 | 4 | 3 |
| escalabilidade | 7 | 5 | 1 | 1 |
| internacionalizacao | 10 | 3 | 5 | 2 |
| manutenibilidade | 15 | 3 | 10 | 2 |
| observabilidade | 10 | 0 | 9 | 1 |
| privacidade-e-conformidade | 17 | 2 | 11 | 4 |
| seguranca | 18 | 11 | 6 | 1 |
| usabilidade-e-acessibilidade | 12 | 2 | 8 | 2 |
| api-agente | 22 | 0 | 0 | 22 |
| app-android | 13 | 5 | 5 | 3 |
| app-ios | 12 | 3 | 6 | 3 |
| landing-page | 9 | 6 | 2 | 1 |
| servicos-cqrs | 13 | 4 | 7 | 2 |
| web-admin-app | 10 | 1 | 2 | 7 |
| web-app | 14 | 3 | 7 | 4 |

## O que a revisão encontrou

- **Módulos fechados:** 00 (13 de 15 RFs completos, 2 adiados) e 01 (43 de 44, 1 adiado) estão na `main` com o gate de fechamento verde. O 03 está completo no PR 68 (47 de 47) e entra na conta de implementados quando for mergeado.
- **Landing (06) não está fechada:** o código e os testes estão na `main`, mas os 42 RFs estão `parcial` porque 40 registros de validação ficaram "a revalidar" depois da troca das telas no PR 22, `RF-LND-LEGAL-003` tem uma execução sem SHA e faltam capturas de `Landing404` e da lista de espera. O `servico-lista-de-espera` (ADR-0037) não existe: o formulário não grava em lugar nenhum.
- **Módulo 00 voltou a ter 10 registros "a revalidar"** na `main` (mudança de tela ou componente depois do fechamento de 2026-12-12). Não muda o veredito da auditoria registrada, mas precisa de nova execução antes do próximo `gate`.
- **Módulo 02:** 17 RFs do catálogo de alimentos estão em progresso (só o `web-app` e o serviço, no PR 67, ainda rascunho); 52 não começaram; 2 adiados até o `servico-saude` estar na `main` (DEC-070).
- **Sem código:** 04 (assistente, 30 RFs, em rascunho), 05 (backoffice, 23 RFs, em rascunho, com 2 telas de esqueleto) e 07 (início, 14 RFs aprovados, esperando o gatilho do DEC-020, que é o fim dos módulos 02 e 03).
- **Observabilidade inteira depende do PR 64** (ADRs 0010, 0011, 0012 e 0014 e os RNF-OBS): sem ele, a `main` não tem logs estruturados com Powertools, tracing, alarmes nem Crashlytics.
- **Lacunas transversais sem épico em andamento:** WAF e limite de taxa da rota de convite (RNF-SEG-010, RNF-SEG-014 na borda), varredura de segredos e dependências no CI (RNF-SEG-012, RNF-MANUT-007), feature toggles (ADR-0013), workflows de CI por componente (ADR-0036), exportação de dados do titular (RNF-PRIV-005), propagação da exclusão de conta aos serviços de alimentação e saúde (RNF-PRIV-006, RNF-CQRS-PRIV-001), privacy manifest do iOS (RNF-IOS-PRIV-001) e nenhuma medição de desempenho (RNF-DESEMP-*), que só faz sentido com `prod`.
- **ADRs com status desatualizado:** 0031, 0033 e 0034 estão `proposto`, mas são a base do código que já está na `main`; 0035 e 0036 também estão `proposto` e parcialmente implementados. Vale levá-los ao responsável numa rodada só de ADRs para aprovar (ou registrar a divergência).
- **ADR-0045 não existe:** o número ficou reservado para a conta do bucket das evidências da auditoria, decisão adiada (ADI-012).
- **RNFs sem registro de validação:** `06-qualidade/validacoes/rnf/` só tem o README. Até isso existir, a situação dos RNFs é uma leitura do código, não uma prova; o item já está no EP-21.

## RF por módulo

### 00-compartilhado — Compartilhado (navegação e dados)

| RF | Título | Situação | Onde | Observação |
|---|---|---|---|---|
| RF-APP-DADOS-001 | Abrir com o que está guardado e atualizar sozinho | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-DADOS-002 | Puxar para atualizar (decidido em 2026-12-10, APP-P-09) | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-DADOS-003 | Sem conexão: a tela continua legível (decidido em 2026-12-10, APP-P-10) | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-DADOS-004 | Sem conexão: ações da família ficam indisponíveis | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-DADOS-005 | Preferências e trabalho em andamento sem conexão | Em progresso | main | parcial; envio da preferência ao voltar a conexão adiado (DEC-034: falta o endpoint de preferências do membro) |
| RF-APP-NAV-001 | Destinos principais e ordem padrão | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-NAV-002 | Forma da navegação pela largura da janela | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-NAV-003 | Trocar de destino sem perder o lugar | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-NAV-004 | Destino atual visível e anunciado | Em progresso | main | Android e iOS prontos; teste de fonte grande no web adiado (DEC-035) |
| RF-APP-NAV-005 | Onde a navegação aparece e onde some | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-NAV-006 | Selo de atenção num destino | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-NAV-007 | Seções dentro de um destino, com voltar entre seções | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-NAV-008 | Mesma navegação para o dependente | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-NAV-009 | Endereços no navegador e "voltar" | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |
| RF-APP-NAV-010 | Ordem dos destinos configurável e item "Mais" | Implementado | main | gate de fechamento passou (DEC-042); registro a revalidar depois de mudança de tela ou componente |

### 01-identidade-e-familia — Identidade e família

| RF | Título | Situação | Onde | Observação |
|---|---|---|---|---|
| RF-IDF-AUTH-001 | Splash padrão do sistema operacional | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-002 | Tela de introdução | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-003 | Entrar com conta Google | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-005 | Destino após o login (decidido em 2026-12-07, PQ-022) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-006 | Sessão mantida entre aberturas | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-007 | Login cancelado ou com falha | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-008 | Sair da conta | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-009 | Login no web-app | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-010 | Excluir conta | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-001 | Adicionar dependente | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-002 | Perfil do dependente | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do dependente | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-004 | Conta Google opcional do dependente | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08) | A fazer | — | adiado (DEC-020): início do módulo 07-inicio |
| RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente (decidido em 2026-12-08, PQ-027) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto (decidido em 2026-12-08, PQ-027) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-008 | Perfil de membro adulto | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-009 | Editar nome de exibição | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-003 | Membro pendente após compartilhar | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-004 | Abertura do link (decidido em 2026-12-07, PQ-021) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-005 | Validade e uso único do convite (decidido em 2026-12-07, PQ-020) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-007 | Cancelar convite pendente | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-008 | Gerar novo convite após expirar | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-009 | Tela de aceite: convite válido | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-010 | Aceitar convite | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-011 | Convite indisponível | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-012 | Convidado já é membro desta família | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-013 | Convidado já é membro de outra família (decidido em 2026-12-07, PQ-023) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-CONVITE-015 | Compartilhar convite no web-app (decidido em 2026-12-08, PQ-035) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-FAMILIA-001 | Criar a primeira família (decidido em 2026-12-07, PQ-022) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-FAMILIA-003 | Nome da família (decidido em 2026-12-08, PQ-032) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-FAMILIA-004 | Promover membro a administrador (decidido em 2026-12-07, PQ-024) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-FAMILIA-005 | Deixar de ser administrador (decidido em 2026-12-07, PQ-024) | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-FAMILIA-006 | Remover membro adulto | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-FAMILIA-007 | Remover perfil de dependente | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |
| RF-IDF-FAMILIA-008 | Sair da família | Implementado | main | gate de fechamento passou; correções do teste manual no PR 62 |

### 02-alimentacao — Alimentação

| RF | Título | Situação | Onde | Observação |
|---|---|---|---|---|
| RF-ALI-CARDAPIO-001 | Ver o cardápio da semana | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-002 | Gerar o cardápio da semana | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-003 | Ver a cobertura das metas por membro e por dia | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-004 | Ajustar uma refeição | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-005 | Aprovar o cardápio | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-006 | Gerar de novo, substituindo o cardápio existente | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-008 | Navegar entre semanas e consultar semanas passadas | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-009 | Avisos quando não é possível atender as metas | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-010 | Replicar (duplicar) uma refeição | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-012 | Replicar (duplicar) um cardápio semanal anterior | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-CARDAPIO-011 | Consultar o cardápio de hoje | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-ALIMENTO-001 | Buscar alimento por nome | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-002 | Buscar alimento por código de barras | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-003 | Ver detalhes do alimento | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-004 | Adicionar alimento do catálogo base ao catálogo da família | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-005 | Cadastrar alimento próprio | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-006 | Editar alimento próprio | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-007 | Excluir alimento próprio | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-008 | Código de barras não encontrado | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-009 | Catálogo base somente leitura para a família | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-010 | Medidas do alimento ("Quanto?") | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-011 | Alimento líquido em mililitros | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-012 | Categoria do alimento | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-013 | Informação nutricional completa | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-014 | Distribuição das calorias por macro | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-015 | Selo de alimento verificado | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-016 | Cadastrar alimento com os valores de uma porção do rótulo | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |
| RF-ALI-ALIMENTO-017 | Gerar o catálogo inicial de alimentos (carga única) | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RECEITA-001 | Listar e buscar receitas da família | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RECEITA-002 | Ver receita | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RECEITA-003 | Criar receita | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RECEITA-004 | Editar receita | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RECEITA-005 | Excluir receita | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RECEITA-006 | Macros calculados da receita | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RECEITA-008 | Ingrediente numa medida do alimento | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RECEITA-009 | Valores por ingrediente e nutrientes por porção | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-001 | Ver o diário do dia | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-002 | Navegar entre dias | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-003 | Registrar um alimento numa refeição | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-004 | Registrar pelo leitor de código de barras | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-005 | Registrar uma receita da família | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-006 | Registrar a refeição planejada no cardápio ("Comi o planejado") | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-007 | Registrar calorias rápidas | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-008 | Editar e remover um registro | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-009 | Favoritos e recentes | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-010 | Copiar uma refeição de outro dia | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-011 | Diário de outro membro (adulto e dependente) | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-012 | Nutrientes do dia | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-013 | Faixa recomendada de calorias por refeição | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-014 | Resumo do dia: consumido, restante e por macro | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-015 | Adicionar pelo botão principal, escolhendo a refeição | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-016 | Detalhe da refeição registrada | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-DIARIO-017 | Adicionar vários alimentos de uma vez | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-001 | Definir a própria meta de macros | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-002 | Definir a meta de macros de um dependente | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-003 | Ver meta de macros | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-004 | Alterar meta de macros | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-005 | Remover meta de macros | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-006 | Adulto vê e edita a meta de outro adulto (sem delegação) | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-007 | Visibilidade da meta entre membros | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-008 | Histórico de alterações da meta (decidido em 2026-12-12, ALI-P-16) | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-009 | Definir a meta por calorias e distribuição em % | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-010 | Calcular uma meta sugerida a partir do objetivo de peso | A fazer | — | adiado (DEC-070): servico-saude publica peso e objetivo de peso na main |
| RF-ALI-MACRO-011 | Restaurar a distribuição padrão | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-MACRO-012 | Avisar quando a meta sugerida ficou antiga | A fazer | — | adiado (DEC-070): servico-saude publica peso e objetivo de peso na main |
| RF-ALI-RESTRICAO-001 | Definir a dieta do membro | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RESTRICAO-002 | Definir alergias e intolerâncias do membro | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RESTRICAO-003 | Restrições de um dependente | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RESTRICAO-004 | Cardápio respeita as restrições de quem come | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RESTRICAO-005 | Avisos de restrição no alimento, na receita e no diário | A fazer | — | pacote carimbado (pronto); código não começou |
| RF-ALI-RESTRICAO-006 | Marcar alérgenos e dietas de um alimento da família | Em progresso | PR 67 | só o web-app (catálogo de alimentos); serviço no PR 67, Android e iOS não começaram |

### 03-saude-e-exercicios — Saúde e exercícios

| RF | Título | Situação | Onde | Observação |
|---|---|---|---|---|
| RF-SAU-EXECUCAO-001 | Iniciar sessão guiada | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-002 | Registrar série | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-003 | Ajustar séries durante a sessão | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-004 | Timer de descanso | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-006 | Anotações da sessão | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-007 | Resumo do treino concluído | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-008 | Salvar ou descartar a sessão e atualizar o treino | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-009 | Retomar sessão interrompida | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXECUCAO-010 | Sessão guiada de um dependente | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXERCICIO-001 | Buscar e filtrar exercícios da biblioteca | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXERCICIO-002 | Ver exercício | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXERCICIO-003 | Criar exercício personalizado da família | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXERCICIO-004 | Editar e excluir exercício personalizado | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXERCICIO-005 | Ver o histórico do exercício de um membro | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-EXERCICIO-006 | Recordes pessoais por exercício | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-OBJETIVO-001 | Listar e ver os objetivos do membro | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-OBJETIVO-002 | Criar objetivo | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-OBJETIVO-003 | Ver andamento do objetivo | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-OBJETIVO-004 | Editar objetivo | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-OBJETIVO-005 | Concluir e arquivar objetivo | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-OBJETIVO-006 | Excluir objetivo | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-OBJETIVO-007 | Gerenciar os objetivos de um dependente | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-PROGRESSO-001 | Registrar progresso em um objetivo | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-PROGRESSO-002 | Ver histórico e gráfico de progresso | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-PROGRESSO-003 | Editar registro | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-PROGRESSO-004 | Excluir registro | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-PROGRESSO-005 | Registrar medida sem objetivo | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-PROGRESSO-006 | Registrar progresso de um dependente e do próprio dependente com conta | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-PROGRESSO-007 | Registrar uma avaliação corporal | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-PROGRESSO-008 | Gordura corporal estimada pelas dobras | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-001 | Listar os treinos do membro | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-002 | Ver treino | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-003 | Criar treino | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-004 | Editar treino | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-005 | Excluir treino | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-006 | Plano semanal de treinos | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-007 | Registrar sessão de treino realizada | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-008 | Gerenciar os treinos de um dependente | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-009 | Adulto vê e edita os treinos de outro adulto (sem delegação) | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-010 | Plano de treino por estrutura (ciclo com folgas) | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-011 | Alvo por série | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-012 | Reordenar exercícios do treino | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-013 | Agrupar exercícios em superset | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-014 | Trocar um exercício do treino por outro equivalente | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-015 | Descanso por exercício e duração estimada do treino | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |
| RF-SAU-TREINO-016 | Copiar treino ou plano para outro membro da família | Implementado | PR 68 | gate de fechamento 47/47 no PR 68 (aguarda merge) |

### 04-assistente-ia — Assistente

| RF | Título | Situação | Onde | Observação |
|---|---|---|---|---|
| RF-IA-FERRAMENTAS-001 | Cobertura total das funcionalidades | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-FERRAMENTAS-002 | Ficha obrigatória de cada ferramenta | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-FERRAMENTAS-003 | Ferramentas espelham commands e queries | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-FERRAMENTAS-004 | Ferramentas visíveis conforme o papel do usuário | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-FERRAMENTAS-005 | Membro-alvo nas ferramentas | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-FERRAMENTAS-006 | Catálogo atualizado junto com a capacidade | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-002 | Paridade com a interface | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-003 | Autorização final pelo serviço de destino | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-004 | Níveis de confirmação | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-005 | Como a confirmação acontece (decidido em 2026-12-07, PQ-040) (decidido em 2026-12-07, PQ-040) | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-006 | Ações em nome de dependente só pelo responsável | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-007 | Dados de outro adulto (sem restrição entre adultos) | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-008 | Auditoria das ações do assistente | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-009 | Conteúdo não é instrução | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-010 | Permissões atuais a cada pedido | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-011 | Pedidos em lote (decidido em 2026-12-07, PQ-041) | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-LIMITES-012 | Não revelar o que o usuário não pode ver | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-001 | Acesso ao assistente | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-002 | Pedido em linguagem natural | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-003 | O assistente sabe quem é o usuário | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-007 | Pedido fora do que o app faz ou não permitido | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-008 | Falha ao executar | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-009 | Histórico da conversa (decidido em 2026-12-07, PQ-039) | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |
| RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | A fazer | — | requisitos em rascunho (rodada r01 aguardando); `api-agente` só tem o esqueleto |

### 05-backoffice — Backoffice

| RF | Título | Situação | Onde | Observação |
|---|---|---|---|---|
| RF-BKO-CATBASE-001 | Listar e buscar itens do catálogo base | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CATBASE-002 | Criar item do catálogo base | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CATBASE-003 | Editar item do catálogo base | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CATBASE-004 | Desativar e reativar item | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CATBASE-005 | Importar itens em lote [sugestão BKO-P-02] | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CATBASE-006 | Revisar sugestões de produtos das famílias [sugestão BKO-P-04] | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CATBASE-007 | Histórico de alterações do item | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-USUARIO-001 | Buscar usuários e famílias | Em progresso | main | só o esqueleto da tela no `web-admin-app`, sem API |
| RF-BKO-USUARIO-002 | Ver a ficha da família | Em progresso | main | só o esqueleto da tela no `web-admin-app`, sem API |
| RF-BKO-USUARIO-003 | Ver a ficha do usuário | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-USUARIO-004 | Bloquear e desbloquear usuário | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-USUARIO-005 | Bloquear e desbloquear família [sugestão BKO-P-09] | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-USUARIO-006 | Ações de suporte: revogar sessões e cancelar convite pendente [sugestão BKO-P-05] | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-USUARIO-007 | Trilha de auditoria das ações dos operadores | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-USUARIO-008 | Apoiar pedidos de privacidade (exportação e exclusão) (decidido em 2026-12-07, PQ-030) | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CUSTO-001 | Ver o custo de nuvem por ambiente e por componente | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CUSTO-002 | Ver o custo de LLM por família e a proporção da meta e do teto | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-CUSTO-003 | Comparar o gasto com os orçamentos mensais | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-ASSIST-001 | Painel de uso e qualidade do assistente | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-ASSIST-002 | Consultar a auditoria de ações do assistente | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-ASSIST-003 | Ver recusas e tentativas suspeitas | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-ASSIST-004 | Revisão de qualidade por amostra [sugestão BKO-P-08] | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |
| RF-BKO-ASSIST-005 | Acesso restrito e registro das consultas | A fazer | — | requisitos em rascunho; `web-admin-app` só tem o esqueleto |

### 06-landing-page — Landing page

| RF | Título | Situação | Onde | Observação |
|---|---|---|---|---|
| RF-LND-COOKIES-001 | Aviso de cookies na primeira visita | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-COOKIES-002 | Aceitar ou recusar com o mesmo esforço | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-COOKIES-003 | Medição só depois do consentimento | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-COOKIES-004 | Rever a escolha pelo rodapé | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-COOKIES-005 | Escolha lembrada e renovada | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-COOKIES-006 | Landing completa sem consentimento | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-LEGAL-001 | Política de privacidade pública | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-LEGAL-002 | Termos de uso públicos | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-LEGAL-003 | Versão e data de vigência dos textos legais | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-LEGAL-004 | Página pública de exclusão de conta | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-LEGAL-005 | Endereços legais estáveis para apps e lojas | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-IDIOMA-001 | Todo o conteúdo em en-US e pt-BR | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-IDIOMA-002 | Idioma da primeira visita | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-IDIOMA-003 | Trocar o idioma na mesma página | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-IDIOMA-004 | Endereço por idioma e indicação aos buscadores | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-IDIOMA-005 | Idioma levado ao app | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-IDIOMA-006 | Selos das lojas e formatos por idioma | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-ESPERA-001 | Modo lista de espera no lugar dos selos das lojas | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-ESPERA-002 | Inscrever o e-mail | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-ESPERA-003 | Informar o uso do e-mail e registrar o consentimento | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-ESPERA-004 | Confirmar o e-mail | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-ESPERA-005 | Sair da lista | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-ESPERA-006 | Fim do modo lista de espera e retenção da inscrição | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-001 | Cabeçalho: logotipo, navegação, idioma e "Entrar" | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-002 | Proposta de valor e chamada principal (hero) | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-003 | Obter o app conforme o dispositivo | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-004 | Como funciona em 3 passos | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-005 | Módulos do produto | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-006 | Destaque do assistente AI Native | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-007 | Privacidade e dependentes | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-008 | Em breve: módulos futuros | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-009 | Perguntas frequentes | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-010 | Chamada final | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INICIO-011 | Rodapé | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INEXISTENTE-001 | Página 404 própria com caminhos de volta | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-INEXISTENTE-002 | Endereços reservados não usam o 404 da landing | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-RECURSOS-001 | Página de recursos com seções por módulo | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-RECURSOS-002 | Seção Família e convites | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-RECURSOS-003 | Seção Alimentação | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-RECURSOS-004 | Seção Saúde e exercícios | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-RECURSOS-005 | Seção Assistente | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |
| RF-LND-RECURSOS-006 | Chamada para obter o app no fim da página | Em progresso | main | código e testes no ar; faltam revalidar o registro e as capturas para passar no gate |

### 07-inicio — Início

| RF | Título | Situação | Onde | Observação |
|---|---|---|---|---|
| RF-INI-ATALHO-001 | Atalhos no Início (decidido em 2026-12-10, INI-P-09) | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-ATALHO-002 | Escolher os atalhos junto com a navegação (decidido em 2026-12-10, APP-P-07) | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-ATALHO-003 | Atalhos padrão (decidido em 2026-12-10, INI-P-09) | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-PASSOS-001 | Sugerir os primeiros passos (decidido em 2026-12-10, INI-P-01) | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-PASSOS-002 | Passo feito some da lista (decidido em 2026-12-10, INI-P-01) | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-PASSOS-003 | Dispensar os primeiros passos (decidido em 2026-12-10, INI-P-01) | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-RESUMO-001 | Saudação com o nome e a data | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-RESUMO-002 | Pilha de avisos que pedem ação | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-RESUMO-003 | Próxima refeição da família | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-RESUMO-004 | Próximo treino de quem está usando | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-RESUMO-005 | Atalho para o assistente | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-RESUMO-006 | Sem módulos "em breve" no app (decidido em 2026-12-10, INI-P-04) | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-RESUMO-007 | Carregamento, erro e sem conexão (decidido em 2026-12-10, INI-P-05) | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |
| RF-INI-RESUMO-008 | Layout por tamanho de tela | A fazer | — | aprovado; espera o gatilho do DEC-020 (depende dos módulos 02 e 03) |

## RNF

### compatibilidade

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-COMPAT-001 | O app Android deve instalar e executar em Android 11 (API 30) ou superior | Implementado | `minSdk 30` no build do Android |
| RNF-COMPAT-002 | O app iOS deve exigir iOS 26 ou superior | Implementado | Deployment target iOS 26 no projeto XcodeGen |
| RNF-COMPAT-003 | Os frontends web devem funcionar nos navegadores evergreen | Em progresso | web roda nos navegadores atuais; testes Playwright só no Chromium, sem matriz de navegadores |
| RNF-COMPAT-004 | Interface deve se adaptar a celular, tablet e dobrável sem perda de função | Implementado | telas capturadas e comparadas nos quatro tamanhos nas auditorias dos módulos 00, 01 e 03 |
| RNF-COMPAT-005 | Contratos de API devem ser retrocompatíveis para versões de app ainda em uso | Em progresso | contratos versionados (`.v1.json`); sem checagem automática de retrocompatibilidade no CI |
| RNF-COMPAT-006 | Usuários em versão não suportada devem receber orientação de atualização | A fazer | nenhuma orientação de atualização para versão não suportada |
| RNF-COMPAT-007 | O runtime de produção deve ter a mesma versão principal do toolchain de desenvolvimento e CI | Em progresso | Node 26.14.0 fixado no repositório; runtime `nodejs26.x` do Lambda ainda depende da PQ-148 |
| RNF-COMPAT-008 | Shell e remotes do `web-app` implantados em momentos diferentes devem continuar funcionando juntos | Em progresso | Module Federation no `web-app`; sem teste de combinação shell × remote |

### custos

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-CUSTOS-001 | O custo ocioso (sem tráfego) deve tender a zero | Implementado | tudo serverless e sem VPC/NAT em `dev` |
| RNF-CUSTOS-002 | Nenhum recurso com custo por hora fixo sem aprovação (ex.: NAT Gateway, instâncias dedicadas, bancos provisionados sempre ligados) | Implementado | política de recurso fixo na IaC (cdk-nag e revisão de PR) |
| RNF-CUSTOS-003 | Cada conta AWS deve ter orçamento mensal e alertas | Implementado | Budgets de `dev` e `prod` na pilha `mfp-org-billing` |
| RNF-CUSTOS-004 | Detecção de anomalia de custo | Implementado | Cost Anomaly Detection (US$ 5 e 40%) na pilha `mfp-org-billing` |
| RNF-CUSTOS-005 | Recursos devem ter tags de custo (`env`, `component`, `owner`) | Implementado | aspect de tags obrigatórias falha o `cdk synth` |
| RNF-CUSTOS-006 | O custo de LLM por família ativa deve ter teto | A fazer | depende do assistente (módulo 04) e do ADR-0024 |
| RNF-CUSTOS-007 | Telemetria e logs devem ter retenção e amostragem para controlar custo | Em progresso | retenção de logs por ambiente na IaC; amostragem de traces no PR 64 |
| RNF-CUSTOS-009 | Orçamento mensal por ambiente (PQ-068) | Implementado | US$ 20 (`dev`) e US$ 50 (`prod`) em `envs/<ambiente>.ts` e no Budget |
| RNF-CUSTOS-010 | Custos fixos inevitáveis aceitos (PQ-069) | Implementado | decisão registrada (PQ-069); nada a construir |
| RNF-CUSTOS-011 | Dashboard de monitoramento de custos (PQ-038) | A fazer | dashboard de custos não existe (EP-15) |
| RNF-CUSTOS-008 | Cada feature nova com custo variável deve declarar a estimativa por usuário ativo | A fazer | sem campo de estimativa por usuário ativo nas fichas das capacidades |

### desempenho

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-DESEMP-001 | Queries (leitura) simples respondem rápido | A fazer | sem medição de latência; `prod` ainda não existe |
| RNF-DESEMP-002 | Commands (escrita) confirmam rápido | A fazer | sem medição de latência; `prod` ainda não existe |
| RNF-DESEMP-003 | Cold start de função serverless limitado | Em progresso | bundle único por função com esbuild; sem medição do init |
| RNF-DESEMP-004 | Primeiro token do assistente | A fazer | depende do assistente (módulo 04) |
| RNF-DESEMP-005 | Apps nativos iniciam rápido | A fazer | sem medição de cold start nos apps |
| RNF-DESEMP-006 | Frontends web carregam rápido | A fazer | sem medição de Core Web Vitals |
| RNF-DESEMP-007 | Interações de UI sem travamento | A fazer | sem medição de frames perdidos |
| RNF-DESEMP-008 | Planejamento semanal de cardápio concluído em tempo útil | A fazer | geração do cardápio (módulo 02) não implementada |
| RNF-DESEMP-009 | Busca por código de barras | A fazer | leitor de código de barras (módulo 02) não implementado |

### disponibilidade-e-resiliencia

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-DISP-001 | Disponibilidade mensal da API e dos frontends em `prod` | Em progresso | sintéticos e alarmes no PR 64; sem `prod` |
| RNF-DISP-002 | Disponibilidade do assistente | A fazer | depende do assistente (módulo 04) |
| RNF-DISP-003 | Recuperação de desastre | A fazer | sem plano de recuperação de desastre testado |
| RNF-DISP-004 | Backups dos dados | Em progresso | PITR nas tabelas do `servico-identidade-familia`; sem teste de restauração |
| RNF-DISP-005 | Falha de dependência externa não derruba o app | Em progresso | apps mostram o guardado e erro claro (ADR-0042); sem teste de falha de dependência externa |
| RNF-DISP-006 | Processamento de eventos e commands é idempotente e com DLQ | Implementado | commands idempotentes, outbox com DLQ e consumidores com retentativa |
| RNF-DISP-007 | Os apps toleram offline/rede ruim em leitura básica | Implementado | `RF-APP-DADOS-001` a `-004` implementados nas três plataformas |
| RNF-DISP-008 | Deploy sem indisponibilidade | Em progresso | Lambda e CloudFront trocam a versão sem janela; sem verificação no deploy |
| RNF-DISP-009 | Página de status/degradação clara ao usuário | A fazer | sem página de status |

### escalabilidade

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-ESCAL-001 | Serviços de backend são stateless e escalam horizontalmente | Implementado | serviços em Lambda, sem estado local |
| RNF-ESCAL-002 | Capacidade escala a zero sem uso | Implementado | Lambda e DynamoDB on-demand escalam a zero |
| RNF-ESCAL-003 | Crescimento de carga sem intervenção manual | Implementado | Lambda e DynamoDB on-demand |
| RNF-ESCAL-004 | Limites de serviço (quotas, concorrência) conhecidos e monitorados | A fazer | sem monitoramento de quotas |
| RNF-ESCAL-005 | Proteção contra picos e abuso (throttling) | Em progresso | throttling no API Gateway (20 req/s, burst 50); sem WAF nem limite por usuário |
| RNF-ESCAL-006 | Leitura escala independentemente da escrita (CQRS) | Implementado | command-side e query-side em funções separadas |
| RNF-ESCAL-007 | Novo ambiente é criado sem alterar código | Implementado | ambiente é um arquivo `envs/<ambiente>.ts` |

### internacionalizacao

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-I18N-001 | Todo texto visível ao usuário em en-US e pt-BR | Implementado | catálogo único de textos en-US e pt-BR gerado para as três plataformas |
| RNF-I18N-002 | Estrutura pronta para novos idiomas | Implementado | catálogo de textos aceita idioma novo sem mudar código |
| RNF-I18N-003 | Formatos de data, hora, número, moeda e unidades seguem o locale | Em progresso | formatação por locale nos módulos 01 e 03; não verificada em todo número e unidade |
| RNF-I18N-004 | Layout tolera expansão de texto e, no futuro, RTL | A fazer | sem pseudo-localização |
| RNF-I18N-005 | Assistente responde no idioma do usuário | A fazer | depende do assistente (módulo 04) |
| RNF-I18N-006 | Mensagens de erro de API são códigos estáveis, traduzidos no cliente | Em progresso | serviços devolvem códigos de erro; tradução no cliente não conferida em todos os fluxos |
| RNF-I18N-007 | Datas e horários armazenados em UTC, exibidos no fuso do usuário/família | Em progresso | datas em UTC nos serviços; fuso da família não conferido em todos os módulos |
| RNF-I18N-008 | Unidade de medida configurável pelo usuário (PQ-147) | Em progresso | unidades no módulo 03 (PR 68); preferência geral do usuário ainda não existe |
| RNF-I18N-009 | Catálogo de alimentos dos EUA inicialmente (PQ-147) | Em progresso | catálogo base de alimentos dos EUA no PR 67 (só web) |
| RNF-I18N-010 | (HARD) URLs, rotas, slugs e âncoras em inglês; en-US é o idioma primário e pt-BR o secundário (decisão do responsável, revisão r01 de `06-landing-page`, 2026-12 | Implementado | rotas e URLs em inglês na landing, no `web-app` e nos apps |

### manutenibilidade

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-MANUT-001 | 100% da infraestrutura é código (IaC) | Em progresso | organização, plataforma e `dev` em CDK (o criado à mão foi importado); `prod` ainda sem workload |
| RNF-MANUT-002 | O ambiente é um parâmetro | Implementado | ambiente como parâmetro (`-c env=<nome>`) |
| RNF-MANUT-003 | Ambientes são reproduzíveis | Em progresso | `envs/prod.ts` existe, mas `prod` ainda não foi implantado |
| RNF-MANUT-004 | Deploy automatizado e promoção entre ambientes | Em progresso | deploy automatizado da infraestrutura (`deploy-dev`, `deploy-prod`); apps e serviços sem pipeline por componente |
| RNF-MANUT-005 | Qualidade de código e testes automatizados | Em progresso | testes automatizados em todos os componentes; só `ci-docs` e `ci-infra` rodam no GitHub |
| RNF-MANUT-006 | Contratos CQRS versionados e testados | Em progresso | schemas versionados em `codigo/contratos`; sem teste de contrato no CI |
| RNF-MANUT-007 | Dependências atualizadas e com varredura de vulnerabilidades | A fazer | sem Dependabot/Renovate nem varredura de vulnerabilidades |
| RNF-MANUT-008 | Documentação e runbooks atualizados | Em progresso | fichas e runbooks existem para parte dos componentes |
| RNF-MANUT-009 | Feature toggles com ciclo de vida | A fazer | feature toggles não implementados (ADR-0013) |
| RNF-MANUT-010 | Regras de dependência entre módulos e camadas (R1–R6 de `09-modulos-e-camadas`) verificadas automaticamente | Em progresso | checagem de camadas no web, landing, backoffice e Android; iOS sem checagem automática |
| RNF-MANUT-011 | Toolchain e dependências fixadas e reprodutíveis | Implementado | versões exatas, `pnpm-lock.yaml` único e tabela de toolchain |
| RNF-MANUT-012 | Política de atualização de versões | Em progresso | política documentada; sem automação de atualização |
| RNF-MANUT-013 | Novo módulo de domínio sem tocar outros domínios | Em progresso | receita e checagens de camada; o módulo 02 e o 03 foram criados sem tocar outros domínios |
| RNF-MANUT-014 | Verificação mobile local com evidência no PR; CI sem Mac nem emulador | Implementado | evidência local de Android e iOS no PR; CI sem Mac |
| RNF-MANUT-015 | (HARD) Todo o código é gerado em inglês (decisão do responsável, revisão r01 de `06-landing-page`, 2026-12-08) | Em progresso | primeira passada de tradução do código no PR 66 |

### observabilidade

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-OBS-001 | Logs estruturados (JSON) com campos padrão | Em progresso | logs estruturados com Powertools no PR 64 |
| RNF-OBS-002 | Trace ponta a ponta de uma ação do usuário | Em progresso | tracing (X-Ray/OpenTelemetry) no PR 64 |
| RNF-OBS-003 | Sem PII/dados de saúde em logs, traces e métricas | Em progresso | pseudonimização no serviço; redação de PII na telemetria no PR 64 |
| RNF-OBS-004 | Métricas de negócio e de plataforma (RED/USE) por serviço | Em progresso | métricas e painéis no PR 64 |
| RNF-OBS-005 | Alertas acionáveis | Em progresso | alarmes no PR 64; canal de alerta e plantão ainda abertos |
| RNF-OBS-006 | Crash e erros nos clientes | Em progresso | porta de telemetria nos apps; Crashlytics e RUM ligados no PR 64 |
| RNF-OBS-007 | Auditoria separada da telemetria operacional | Em progresso | trilha organizacional e chave de auditoria; auditoria de aplicação ainda não separada |
| RNF-OBS-009 | Google Analytics 4 (GA4) nos frontends web, com consentimento (decisão do responsável, iteração 07) | Em progresso | GA4 com consentimento na landing; `web-app` e `web-admin-app` ainda sem |
| RNF-OBS-010 | Dashboard de custos como parte da observabilidade | A fazer | dashboard de custos não existe |
| RNF-OBS-008 | Retenção e amostragem controladas | Em progresso | retenção na IaC; amostragem no PR 64 |

### privacidade-e-conformidade

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-PRIV-001 | Inventário de dados pessoais e sensíveis com finalidade e base legal por categoria | Em progresso | inventário documentado em `privacidade-e-conformidade`; base legal por categoria ainda aberta |
| RNF-PRIV-002 | Consentimento explícito, granular e revogável para dados de saúde e para uso do assistente | Em progresso | aceite de termos no módulo 01; consentimento granular de saúde e do assistente não implementado |
| RNF-PRIV-003 | Dados de dependentes: responsável principal controla e consente; coleta mínima | Em progresso | dependente gerenciado pelo responsável (módulo 01); consentimento formal do responsável pendente |
| RNF-PRIV-004 | Minimização: coletar apenas o necessário | Em progresso | coleta mínima nos módulos 01, 02 e 03; sem verificação sistemática |
| RNF-PRIV-005 | Direito de acesso e portabilidade | A fazer | sem exportação de dados do titular |
| RNF-PRIV-006 | Direito de correção e exclusão (inclui "Sair da família", "Excluir conta" no perfil do usuário e exclusão da família; PQ-030) | Em progresso | "Sair da família" e "Excluir conta" no módulo 01; propagação aos serviços de alimentação e saúde pendente |
| RNF-PRIV-007 | Retenção definida por categoria | Em progresso | TTL em convites e outbox; política por categoria não aplicada em todos os dados |
| RNF-PRIV-008 | Dados de saúde e conteúdo de chat não vão para telemetria, analytics nem dados de treinamento de modelos de terceiros | Em progresso | pseudonimização e redação (PR 64); falta prova sistemática |
| RNF-PRIV-009 | Residência e transferência internacional de dados | Em progresso | tudo em `us-east-1`; SCP de regiões ainda `detached` |
| RNF-PRIV-010 | Resposta a incidentes de segurança com dados pessoais | A fazer | sem plano de resposta a incidentes |
| RNF-PRIV-011 | Termos de uso e política de privacidade (a definir, PQ-051), em linguagem simples, em en-US e pt-BR | Em progresso | páginas de privacidade e termos na landing; textos finais pendentes (PQ-179, PQ-205) |
| RNF-PRIV-012 | Encarregado (DPO) e canal do titular | Em progresso | canal `support@my-family-pal.com`; encarregado (DPO) não definido |
| RNF-PRIV-013 | Acesso do backoffice a dados de usuário é mínimo, justificado e auditado | A fazer | backoffice só tem o esqueleto, sem acesso a dados |
| RNF-PRIV-014 | Consentimento de cookies e rastreadores nos frontends web (landing, web-app, web-admin-app), incluindo o Google Analytics 4 (RNF-OBS-009) | Em progresso | consentimento de cookies na landing; `web-app` e `web-admin-app` pendentes |
| RNF-PRIV-015 | Aviso (disclaimer) ao marcar que o novo membro é menor de idade (PQ-051) | Implementado | aviso ao marcar "É dependente" implementado no módulo 01 |
| RNF-PRIV-016 | Conformidade com COPPA e leis estaduais dos EUA para dados de dependentes e privacidade de saúde nos EUA | A fazer | checklist COPPA e leis estaduais não feito |
| RNF-PRIV-017 | Acesso entre adultos da mesma família (PQ-028/PQ-144) | Implementado | autorização entre adultos implementada no `servico-identidade-familia` |

### seguranca

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-SEG-001 | Cada ambiente em conta AWS própria, com isolamento de rede e de dados | Implementado | contas `mfp-dev` e `mfp-prod` separadas (ADR-0001) |
| RNF-SEG-002 | Menor privilégio em IAM | Em progresso | roles de CI e de workload restritas; SCPs ainda `detached` |
| RNF-SEG-003 | Acesso humano sem chaves de longa duração | Implementado | IAM Identity Center e OIDC no CI, sem chaves longas |
| RNF-SEG-004 | MFA obrigatório para administradores (AWS e backoffice) | Em progresso | MFA no Identity Center; pool do backoffice com MFA ainda não existe |
| RNF-SEG-005 | Criptografia em trânsito | Implementado | HTTPS no CloudFront e no API Gateway |
| RNF-SEG-006 | Criptografia em repouso | Implementado | DynamoDB e buckets cifrados (chave KMS por ambiente) |
| RNF-SEG-007 | Segredos fora do código e do repositório | Implementado | segredos em SSM e `.env` fora do Git |
| RNF-SEG-008 | Autenticação e autorização em toda requisição | Implementado | autorizador Cognito e RBAC por família no serviço |
| RNF-SEG-009 | Tokens e sessões seguros | Implementado | Authorization Code + PKCE, refresh e armazenamento seguro nos apps |
| RNF-SEG-010 | Proteção de borda | Em progresso | CloudFront na borda; WAF e limite de taxa da rota de convite ainda não existem |
| RNF-SEG-011 | Cabeçalhos de segurança e proteção web | Implementado | `ResponseHeadersPolicy` com cabeçalhos de segurança no CloudFront |
| RNF-SEG-012 | Segurança no ciclo de desenvolvimento | Em progresso | cdk-nag no CI de infra; sem gitleaks nem varredura de dependências |
| RNF-SEG-013 | Auditoria e detecção na conta de segurança | Em progresso | CloudTrail organizacional, GuardDuty e Access Analyzer; Security Hub e Config entram com `prod` |
| RNF-SEG-014 | Links de convite seguros | Implementado | token de 128 bits guardado como hash e cifrado com KMS (ADR-0041) |
| RNF-SEG-016 | Ambiente `dev` restrito por padrão (PQ-073) | Implementado | `dev` restrito por allowlist de contas Google |
| RNF-SEG-017 | Exclusão de conta remove também os dados do usuário na família (PQ-030) | Em progresso | exclusão de conta no módulo 01; dados nos serviços de alimentação e saúde ainda não |
| RNF-SEG-018 | Autorização entre adultos da família (PQ-028/PQ-144) | Implementado | regras de acesso entre adultos no `servico-identidade-familia` |
| RNF-SEG-015 | Backoffice com acesso restrito | A fazer | backoffice sem pool próprio nem restrição |

### usabilidade-e-acessibilidade

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-USAB-001 | Conformidade WCAG 2.2 nível AA em web e equivalentes mobile | Em progresso | componentes com rótulos e alvos; sem auditoria WCAG automatizada (axe) |
| RNF-USAB-002 | Contraste suficiente em claro e escuro | Em progresso | paleta com contraste verificado nos tokens; sem checagem automática nas telas |
| RNF-USAB-003 | Dark mode suportado e seguindo o sistema | Implementado | tema escuro seguindo o sistema nas três plataformas (capturas escuras nas auditorias) |
| RNF-USAB-004 | Alvos de toque mínimos | Em progresso | alvos mínimos nos componentes do design system; sem checagem automática |
| RNF-USAB-005 | Escala de fonte do sistema respeitada | Em progresso | fonte grande testada no Android e iOS; web adiado (DEC-035) |
| RNF-USAB-006 | Leitores de tela | Em progresso | rótulos de acessibilidade nos componentes; sem roteiro de TalkBack/VoiceOver |
| RNF-USAB-007 | Layout adaptativo para tablets e foldables | Implementado | layouts compacto, médio e expandido nas três plataformas |
| RNF-USAB-008 | Movimento reduzido e sem dependência só de cor | Em progresso | estados não dependem só de cor; movimento reduzido não verificado |
| RNF-USAB-009 | Navegação por teclado e foco visível em web | Em progresso | foco visível no web; navegação por teclado sem teste |
| RNF-USAB-010 | Eficiência nas tarefas principais | A fazer | sem medição de passos e tempo das tarefas principais |
| RNF-USAB-011 | Linguagem clara e mensagens de erro úteis | Em progresso | mensagens do catálogo de textos; sem revisão sistemática |
| RNF-USAB-012 | Assistente acessível | A fazer | depende do assistente (módulo 04) |

### api-agente

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-AGENTE-SEG-001 | O agente age somente com as capacidades do usuário autenticado | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-002 | Confirmação explícita para ações sensíveis/destrutivas | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-CUSTOS-001 | Limites de custo/tokens por turno, usuário e família | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-DESEMP-001 | Latência do primeiro token | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-OBS-001 | Auditoria de cada ação do agente | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-PRIV-001 | Conversas e dados de saúde protegidos | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-DISP-001 | Degradação sem o LLM | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-ESCAL-001 | Stateless; estado da conversa em armazenamento gerenciado; suporta streaming pela borda (CloudFront) | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-QUAL-001 | Qualidade e segurança do assistente avaliadas continuamente | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-I18N-001 | Responde no idioma do perfil (en-US ou pt-BR) | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-MANUT-001 | Estrutura hexagonal e isolamento verificáveis (mesmas camadas dos serviços, ADR-0033; não declara pacote de nenhum serviço CQRS; `domain`/`application` sem Fast | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-003 | Identidade validada e propagada | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-004 | Ferramentas expostas ao LLM filtradas pelas permissões do usuário; autorização final no serviço de destino | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-005 | Agente sem acesso direto a dados | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-006 | Defesa contra prompt injection | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-007 | Ações sensíveis exigem confirmação | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-008 | Isolamento entre famílias e usuários | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-009 | Dependentes | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-010 | Limites de abuso e custo | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-011 | Auditoria completa e imutável | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-012 | Segredos do provedor de LLM fora do código e do cliente | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |
| RNF-AGENTE-SEG-013 | Isolamento da execução | A fazer | `api-agente` só tem o esqueleto; módulo 04 em requisitos |

### app-android

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-ANDROID-COMPAT-001 | `minSdk 30` (Android 11); `targetSdk` na versão estável exigida pela Google Play | Implementado | `minSdk 30` e `targetSdk` atual |
| RNF-ANDROID-USAB-001 | Adaptativo para tablets e foldables | Implementado | window size classes nas telas dos módulos 00, 01 e 03 |
| RNF-ANDROID-USAB-002 | Alvos de toque >= 48 dp; fonte até 200%; TalkBack; dark mode com a paleta da marca, sem cor dinâmica (Material You), conforme proposta do [ADR-0027](../../../03 | Em progresso | dark mode e alvos de 48 dp; fonte 200% e TalkBack sem auditoria completa |
| RNF-ANDROID-OBS-001 | Firebase Crashlytics para crashes e erros não fatais, com versão e build | Em progresso | Crashlytics no PR 64 |
| RNF-ANDROID-OBS-002 | Crashlytics sem PII nem dados de saúde (sem IDs de e-mail, logs customizados sem conteúdo sensível); coleta condicionada a consentimento | Em progresso | regras sem PII no PR 64 |
| RNF-ANDROID-DESEMP-001 | Cold start | A fazer | sem medição |
| RNF-ANDROID-DESEMP-002 | Tamanho do app | A fazer | sem medição |
| RNF-ANDROID-DESEMP-003 | Fluidez | A fazer | sem medição |
| RNF-ANDROID-SEG-001 | Segredos e tokens | Em progresso | tokens no armazenamento do app; cifragem e revisão de segredos não conferidas |
| RNF-ANDROID-COMPAT-002 | App Links verificados para convites (`my-family-pal.com/invite/{token}`) | Em progresso | `assetlinks.json` gerado; verificação dos App Links só em `dev` |
| RNF-ANDROID-DISP-001 | Funciona com rede ruim; cache de leitura e erros claros | Implementado | cache Room e erros claros (`RF-APP-DADOS-*`) |
| RNF-ANDROID-MANUT-001 | Regras de módulos e camadas verificadas no build (`:feature` só depende de `:core`; `:core` não depende de `:feature`; ninguém depende de `:app`; `domain`/`appl | Implementado | `ArchitectureConventionPlugin` verifica as regras no build |
| RNF-ANDROID-MANUT-002 | Build reprodutível | Implementado | version catalog com versões exatas |

### app-ios

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-IOS-COMPAT-001 | Deployment target iOS 26 | Implementado | deployment target iOS 26 |
| RNF-IOS-USAB-001 | iPad e multitarefa | Implementado | layouts de iPad capturados nas auditorias |
| RNF-IOS-USAB-002 | Dynamic Type completo | Em progresso | Dynamic Type nos componentes; sem auditoria de todas as categorias |
| RNF-IOS-USAB-003 | VoiceOver, alvos >= 44 pt, dark mode, Reduzir Movimento, Aumentar Contraste | Em progresso | dark mode e alvos de 44 pt; VoiceOver e Reduzir Movimento sem auditoria |
| RNF-IOS-OBS-001 | Coleta de crashes e desempenho sem PII (ferramenta proposta no ADR-0012: Firebase Crashlytics e Performance Monitoring, como no Android) | Em progresso | coleta de crashes no PR 64 |
| RNF-IOS-DESEMP-001 | Cold start | A fazer | sem medição |
| RNF-IOS-DESEMP-002 | Tamanho do app | A fazer | sem medição |
| RNF-IOS-SEG-001 | Tokens em Keychain; sem segredos no binário; App Attest (avaliar) | Em progresso | tokens no Keychain; App Attest não avaliado |
| RNF-IOS-COMPAT-002 | Universal Links para convites (`my-family-pal.com/invite/{token}`) | Em progresso | `apple-app-site-association` gerado; Universal Links só em `dev` |
| RNF-IOS-PRIV-001 | Privacy manifest e rótulos de privacidade corretos; permissão de saúde (HealthKit, se usado) apenas com consentimento | A fazer | sem privacy manifest nem rótulos da loja |
| RNF-IOS-MANUT-001 | Regras de módulos e camadas verificadas (manifest de feature só aponta para `../../Core`; `Core` não referencia features; `Domain`/`Application` sem `SwiftUI`,  | Em progresso | pacotes Core e Features separados; sem checagem automática das regras |
| RNF-IOS-MANUT-002 | Projeto Xcode reprodutível | Implementado | projeto gerado pelo XcodeGen |

### landing-page

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-LANDING-DESEMP-001 | Core Web Vitals e LCP | A fazer | sem medição de Core Web Vitals |
| RNF-LANDING-DESEMP-002 | Pré-renderização (SSG) das páginas públicas | Implementado | pré-renderização própria das páginas públicas |
| RNF-LANDING-SEO-001 | SEO técnico | Em progresso | metadados e `hreflang`; sitemap e verificação de SEO não conferidos |
| RNF-LANDING-USAB-001 | Acessibilidade | Em progresso | sem auditoria de acessibilidade automatizada |
| RNF-LANDING-PRIV-001 | Privacidade e cookies | Implementado | banner de consentimento próprio e GA4 só depois do aceite |
| RNF-LANDING-ESCAL-001 | Servida inteiramente pelo CDN; independente da API | Implementado | servida pelo CloudFront, sem depender da API |
| RNF-LANDING-COMPAT-001 | Rotas reservadas coexistem | Implementado | rotas reservadas (`/app`, `/api`, `/invite`) coexistem |
| RNF-LANDING-I18N-001 | en-US (primário) e pt-BR; `lang` e `hreflang` para os dois idiomas; URLs em inglês | Implementado | en-US e pt-BR com `lang` e `hreflang` |
| RNF-LANDING-MANUT-001 | Fronteiras e restrições verificadas (regras L1–L8: `marketing` e `invite-fallback` não se importam; camadas hexagonais; `marketing` sem rede; sem `@mfp/web-auth | Implementado | `check-architecture.ts` e teste de arquitetura |

### servicos-cqrs

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-CQRS-DESEMP-001 | Latência de query | A fazer | sem medição |
| RNF-CQRS-DESEMP-002 | Latência de command | A fazer | sem medição |
| RNF-CQRS-DESEMP-003 | Cold start do app Fastify (init da função, bundle único por função com esbuild, sem SDK não usado) | Em progresso | bundle único por função com esbuild; sem medição do init |
| RNF-CQRS-DISP-001 | Idempotência de commands | Implementado | `Idempotency-Key` em todos os commands |
| RNF-CQRS-DISP-002 | Consumidores de eventos idempotentes, com retentativa e DLQ | Implementado | consumidores idempotentes com retentativa e DLQ |
| RNF-CQRS-CONS-001 | Consistência eventual das projeções | Em progresso | métrica de atraso de projeção no PR 64 |
| RNF-CQRS-CONS-002 | Experiência com consistência eventual | Em progresso | apps tratam o command aceito; sem padrão único para consistência eventual |
| RNF-CQRS-SEG-001 | Autorização no serviço (RBAC por família/papel) em todo command e query, independentemente do cliente (inclusive o agente) | Implementado | RBAC por família e papel em todo command e query do serviço |
| RNF-CQRS-SEG-002 | Validação de tokens Cognito e escopo mínimo; roles de workload com menor privilégio por serviço | Em progresso | validação de token Cognito; roles de workload por serviço não revisadas |
| RNF-CQRS-MANUT-002 | Estrutura hexagonal verificável e template sem envelhecer | Em progresso | template hexagonal e gerador de serviço; sem checagem de camadas automática |
| RNF-CQRS-MANUT-001 | Contratos versionados e retrocompatíveis | Em progresso | contratos versionados; sem teste de compatibilidade no CI |
| RNF-CQRS-PRIV-001 | Exclusão e exportação por família/titular propagadas aos serviços | Em progresso | exclusão no `servico-identidade-familia`; propagação aos outros serviços e exportação pendentes |
| RNF-CQRS-ESCAL-001 | Stateless; escala a zero; leitura e escrita escalam separadamente | Implementado | Lambda stateless, leitura e escrita separadas |

### web-admin-app

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-ADMIN-SEG-001 | MFA obrigatório para todo administrador | A fazer | pool do backoffice com MFA não existe |
| RNF-ADMIN-SEG-002 | Acesso restrito por papel e lista explícita de operadores | A fazer | sem papéis de operador |
| RNF-ADMIN-SEG-003 | Restrição de rede opcional na borda | A fazer | sem restrição de rede |
| RNF-ADMIN-PRIV-001 | Acesso a dados de usuários mínimo e auditado | A fazer | sem acesso a dados nem auditoria |
| RNF-ADMIN-PRIV-002 | Google Analytics 4 e cookies com consentimento | A fazer | sem GA4 nem consentimento no backoffice |
| RNF-ADMIN-SEG-004 | Sem indexação e cabeçalhos estritos | Em progresso | `noindex` no `web-admin-app`; cabeçalhos estritos sem distribuição própria |
| RNF-ADMIN-COMPAT-001 | Navegadores desktop evergreen; mobile fora de escopo | Em progresso | esqueleto web desktop |
| RNF-ADMIN-USAB-001 | WCAG 2.2 AA, teclado e dark mode | A fazer | esqueleto sem telas reais |
| RNF-ADMIN-DESEMP-001 | Carregamento inicial e listagens | A fazer | sem listagens reais |
| RNF-ADMIN-MANUT-001 | Fronteiras entre módulos internos verificadas (`users-families`, `catalog`, `assistant-monitoring` não se importam nem importam `src/app`; `domain` puro; `appli | Implementado | teste de arquitetura do `web-admin-app` |

### web-app

| RNF | Requisito | Situação | Evidência ou o que falta |
|---|---|---|---|
| RNF-WEB-DESEMP-001 | Core Web Vitals (campo, p75, 4G) | A fazer | sem medição de campo |
| RNF-WEB-DESEMP-002 | Orçamento de bundle do shell | Em progresso | orçamento definido; shell ainda acima de 200 KB gzip |
| RNF-WEB-DESEMP-003 | Orçamento por remote | A fazer | sem verificação do orçamento por remote |
| RNF-WEB-DESEMP-004 | Carga de remote | A fazer | sem medição de `loadRemote` |
| RNF-WEB-ESCAL-001 | Hospedagem estática serverless | Implementado | S3 privado + CloudFront |
| RNF-WEB-COMPAT-001 | Roteamento sob `/app` | Implementado | roteamento sob `/app` |
| RNF-WEB-COMPAT-002 | Compatibilidade shell × remotes | Em progresso | Module Federation; sem teste de versões cruzadas |
| RNF-WEB-SEG-001 | Cabeçalhos e sessão | Em progresso | cabeçalhos no CloudFront e sessão PKCE; CSP específica do `web-app` não conferida |
| RNF-WEB-USAB-001 | WCAG 2.2 AA, teclado, zoom 200%, dark mode, responsivo (celular a desktop) | Em progresso | responsivo e dark mode; sem auditoria WCAG nem teste de zoom 200% |
| RNF-WEB-OBS-001 | Erros e RUM sem PII | Em progresso | adaptador RUM em `web-telemetry`; ligado no PR 64 |
| RNF-WEB-DISP-001 | Versão nova não quebra sessões abertas | Em progresso | remotes versionados; sem teste de sessão aberta durante deploy |
| RNF-WEB-MANUT-001 | Fronteiras entre módulos verificadas (remote não importa outro remote nem declara `@mfp/web-app-*`; `domain` sem fetch/DOM/storage; `application` só `domain`; s | Implementado | teste de arquitetura do shell e dos remotes |
| RNF-WEB-PRIV-001 | Google Analytics 4 e cookies com consentimento | A fazer | GA4 e consentimento ainda não no `web-app` |
| RNF-WEB-DISP-002 | Falha isolada por remote | Em progresso | remotes carregados isoladamente; sem teste de falha de um remote |

## ADR

| ADR | Decisão | Status do documento | Situação | Evidência ou o que falta |
|---|---|---|---|---|
| ADR-0001 | Estratégia multi-conta AWS e isolamento de ambientes | aprovado | Implementado | organização, OUs e contas criadas e importadas no CDK; SCPs em estágio `detached` |
| ADR-0002 | Região AWS primária | aprovado | Implementado | `us-east-1` em todos os ambientes |
| ADR-0003 | Domínio `my-family-pal.com` e roteamento por path no CloudFront | aprovado | Em progresso | paths no CloudFront de `dev`; apex de `prod` aguarda a troca dos servidores de nome |
| ADR-0004 | Frontends web estáticos em S3 privado + CloudFront | aprovado | Implementado | S3 privado + CloudFront com OAC |
| ADR-0005 | Serverless-first, custo ocioso ~zero e sem VPC por padrão | aprovado | Implementado | sem VPC nem NAT |
| ADR-0006 | Compute dos serviços CQRS: AWS Lambda + API Gateway HTTP API | aprovado | Implementado | Lambda + HTTP API nos serviços |
| ADR-0007 | Compute do `api-agente`: Bedrock AgentCore Runtime, com Lambda streaming como plano B | aprovado | A fazer | `api-agente` só tem o esqueleto |
| ADR-0008 | Infraestrutura como código com AWS CDK v2 (TypeScript) | aprovado | Implementado | CDK v2 em TypeScript (`codigo/infra`) |
| ADR-0009 | CI/CD com GitHub Actions, OIDC por conta e promoção dev → prod | aprovado | Em progresso | OIDC e deploy de infraestrutura no GitHub; apps e serviços sem pipeline por componente |
| ADR-0010 | Logging estruturado e tracing distribuído | aprovado | Em progresso | logs estruturados e tracing no PR 64 |
| ADR-0011 | Métricas, alertas e dashboards | aprovado | Em progresso | métricas, alarmes e painéis no PR 64 |
| ADR-0012 | Monitoramento de mobile e frontends web | aprovado | Em progresso | Crashlytics e RUM no PR 64 |
| ADR-0013 | Feature toggles | aprovado | A fazer | feature toggles não implementados |
| ADR-0014 | Privacidade, retenção e amostragem da telemetria | aprovado | Em progresso | pseudonimização no serviço; retenção e amostragem no PR 64 |
| ADR-0015 | Identidade com Amazon Cognito, Google federado e claims de família | aprovado | Implementado | Cognito com Google, PKCE e claims de família em `dev` |
| ADR-0016 | Linguagem e runtime do back-end: TypeScript em Node.js (arm64) | aprovado | Implementado | TypeScript em Node arm64 |
| ADR-0017 | O assistente age com as capacidades do usuário (repasse do token no MVP) | aprovado | A fazer | depende do `api-agente` |
| ADR-0018 | Contratos CQRS: commands e queries RPC sobre HTTP, eventos em CloudEvents, JSON Schema | aprovado | Implementado | commands e queries RPC e CloudEvents nos serviços |
| ADR-0019 | Eventos com EventBridge + SQS e outbox via DynamoDB Streams e EventBridge Pipes | aprovado | Implementado | EventBridge + SQS e outbox via DynamoDB Streams e Pipes |
| ADR-0020 | Persistência: DynamoDB on-demand, tabelas por serviço, estado atual + outbox, chave por família | aprovado | Implementado | DynamoDB on-demand, tabela por serviço |
| ADR-0021 | Frontends web em React + Vite: SPAs e landing pré-renderizada | aprovado | Implementado | landing com Vite e pré-renderização; `web-app` seguiu o ADR-0032 |
| ADR-0022 | Apps mobile nativos: Kotlin/Compose (minSdk 30) e Swift/SwiftUI (iOS 26), adaptativos | aprovado | Implementado | Kotlin/Compose e Swift/SwiftUI nas versões mínimas |
| ADR-0023 | Convites por link universal, share nativo e deferred deep link sem terceiros | aprovado | Em progresso | link universal e página de convite; deferred deep link e ids das lojas pendentes |
| ADR-0024 | Provedor de LLM: Amazon Bedrock (proposto) | proposto | A fazer | `proposto` e adiado com gatilho (provedor de LLM) |
| ADR-0025 | Tokens como fonte única e geração para as plataformas com Style Dictionary | aprovado | Em progresso | tokens como fonte única; geração automática para todas as plataformas incompleta |
| ADR-0026 | Componentes nativos de cada plataforma, tematizados pelos tokens | aprovado | Implementado | componentes nativos tematizados nas três plataformas |
| ADR-0027 | Paleta da marca (sem cor dinâmica) e Liquid Glass só na moldura do iOS 26 | aprovado | Implementado | paleta da marca sem cor dinâmica |
| ADR-0028 | Layout adaptativo por classes de largura de janela | aprovado | Implementado | layout por classes de largura nas três plataformas |
| ADR-0029 | Iconografia única (Lucide) e fontes empacotadas (DM Sans e Fraunces) | aprovado | Implementado | Lucide e fontes DM Sans e Fraunces empacotadas |
| ADR-0030 | Código e testes em `codigo/`, documentação em `04-componentes` | aprovado | Implementado | código em `codigo/` |
| ADR-0031 | Apps mobile multi-modulares: módulos técnicos (`core`) + módulos de domínio (`feature`), camadas hexagonais; Kotlin 2.5 / Swift 6.4.3 | proposto | Implementado | apps multi-modulares em uso; o ADR ainda está `proposto` |
| ADR-0032 | Frontends web: React 19.3.1 em Node 26.14.0, arquitetura hexagonal; `web-app` em microfrontends com webpack 5 + Module Federation 2 | aprovado | Implementado | React hexagonal e microfrontends no `web-app` |
| ADR-0033 | Microsserviços: Fastify 5.12.8 em Node 26.14.0, hexagonal, em Lambda via `@fastify/aws-lambda`; template de serviço | proposto | Implementado | serviços Fastify hexagonais com template; o ADR ainda está `proposto` |
| ADR-0034 | Monorepo JS/TS: pnpm workspaces em `codigo/`, Node 26.14.0 fixado, TypeScript 7, Vitest, versões exatas | proposto | Implementado | monorepo pnpm com Node 26 fixado; o ADR ainda está `proposto` |
| ADR-0035 | Ambiente local completo: serviços como processos Node, emuladores em Docker, emissor OIDC local e borda local por path | proposto | Em progresso | `codigo/ambiente-local` existe; o ADR ainda está `proposto` |
| ADR-0036 | Estrutura de `.github/workflows`, templates de PR como Definition of Done e testes de dispositivo locais com evidência no PR | proposto | Em progresso | templates de PR e `ci-docs`/`ci-infra`; faltam os workflows por componente; o ADR ainda está `proposto` |
| ADR-0037 | Lista de espera da landing: serviço próprio (`servico-lista-de-espera`), duplo opt-in com Amazon SES e inscrição sem data de vencimento | aprovado | A fazer | formulário da landing pronto; `servico-lista-de-espera` não existe |
| ADR-0038 | Armazenamento local nos apps: o que fica no aparelho, onde e por quanto tempo | aprovado | Em progresso | cache local nos módulos 00, 01 e 03 (PR 68); módulo 02 pendente |
| ADR-0039 | Execução em segundo plano nos apps mobile: Live Activity no iOS, worker em primeiro plano com notificação fixa no Android | aprovado | Em progresso | Live Activity e notificação fixa do treino no PR 68 |
| ADR-0040 | Privacidade do treino em segundo plano: permissão mínima no Android e conteúdo mínimo na tela de bloqueio | aprovado | Em progresso | permissão mínima do treino em segundo plano no PR 68 |
| ADR-0041 | Token de convite guardado também cifrado com uma chave KMS do serviço, para compartilhar de novo o mesmo link | aprovado | Implementado | token de convite cifrado com KMS no serviço |
| ADR-0042 | Offline first para exibir, online first para agir | aprovado | Implementado | `RF-APP-DADOS-001` a `-004` implementados |
| ADR-0043 | Auditoria de desenvolvimento por RF: um relatório holístico por módulo, com mídias fora do git | aprovado | Implementado | `auditoria_dev.py` e relatórios por módulo |
| ADR-0044 | Auditoria de desenvolvimento como portão antes do PR, evidências móveis automatizadas (testes de captura nativos e Maestro) e aderência ao design | aprovado | Implementado | `gate` antes do PR e evidências móveis |
| ADR-0046 | Catálogo base de alimentos: cópia própria e versionada, USDA FoodData Central e Open Food Facts (banco separado sob ODbL) | aprovado | Em progresso | catálogo base e licenças no PR 67 |
| ADR-0047 | Valores nutricionais por 100 g ou 100 mL, medidas convertidas no serviço e valores congelados no registro | aprovado | Em progresso | valores por 100 g e medidas no `servico-alimentacao` do PR 67 |
| ADR-0048 | Leitor de código de barras: no aparelho, sem enviar imagem, e digitação na web | aprovado | A fazer | leitor de código de barras não implementado |
| ADR-0049 | Registro no próprio diário sem conexão (exceção ao ADR-0042) | rejeitado | Não se aplica | rejeitado na revisão do módulo 02 |
| ADR-0050 | Geração do cardápio por otimização determinística no serviço; o assistente só pede e explica | aprovado | A fazer | geração do cardápio não implementada |
| ADR-0051 | Variantes `mock`, `dev` e `prod` nos apps nativos: adaptadores simulados fora do binário de dev e prod | aprovado (PR 65) | Em progresso | variantes mock, dev e prod no PR 65 (fase 1) |
