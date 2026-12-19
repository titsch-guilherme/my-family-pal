---
id: VAL-MOD-IDF
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-18
---

# Validações — 01-identidade-e-familia

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 56 de 65 RFs; a revalidar: 44.

### `autenticacao-email-senha`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-SENHA-001 | Criar conta com e-mail e senha | não iniciado | — | — | — |
| RF-IDF-SENHA-002 | Confirmar o e-mail com código | não iniciado | — | — | — |
| RF-IDF-SENHA-003 | Entrar com e-mail e senha | não iniciado | — | — | — |
| RF-IDF-SENHA-004 | Esqueci minha senha | não iniciado | — | — | — |
| RF-IDF-SENHA-005 | Regras de senha | não iniciado | — | — | — |
| RF-IDF-SENHA-006 | Bloqueio por tentativas | não iniciado | — | — | — |
| RF-IDF-SENHA-007 | Trocar a senha no perfil | não iniciado | — | — | — |
| RF-IDF-SENHA-008 | Mesmo e-mail com Google e com senha | não iniciado | — | — | — |
| RF-IDF-SENHA-009 | Toggle no servidor e na interface, em dev e prod | não iniciado | — | — | — |

### `autenticacao-google`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-AUTH-001 | Splash padrão do sistema operacional | automatizado | 6/6 | E2 2026-12-12 `623c7d3` Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-AUTH-001.md](autenticacao-google/RF-IDF-AUTH-001.md) |
| RF-IDF-AUTH-002 | Tela de introdução | automatizado ⚠ revalidar (3 artefato(s)) | 4/4 | E2 2026-12-12 `623c7d3` Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-AUTH-002.md](autenticacao-google/RF-IDF-AUTH-002.md) |
| RF-IDF-AUTH-003 | Entrar com conta Google | automatizado ⚠ revalidar (3 artefato(s)) | 6/6 | E4 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-AUTH-003.md](autenticacao-google/RF-IDF-AUTH-003.md) |
| RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | automatizado | 1/1 | E4 2026-12-12 `ceb5d6c` Local macOS: Vitest (serviço command-side 92 e query-side 41; web-app 159): passou | [RF-IDF-AUTH-004.md](autenticacao-google/RF-IDF-AUTH-004.md) |
| RF-IDF-AUTH-005 | Destino após o login | automatizado ⚠ revalidar (2 artefato(s)) | 14/14 | E7 2026-12-17 `1833398` Local macOS: Vitest e Chromium: passou | [RF-IDF-AUTH-005.md](autenticacao-google/RF-IDF-AUTH-005.md) |
| RF-IDF-AUTH-006 | Sessão mantida entre aberturas | verificado em dev | 16/16 | E8 2026-12-14 `2003d0c` prod (`https://my-family-pal.com/app/`), depois do deploy-prod 49197444371: teste manual do Guilherme com a conta dele, C03 web (link direto `/app/workouts/new?ex=back-squat` numa aba nova, logado, abre sem o login): passou | [RF-IDF-AUTH-006.md](autenticacao-google/RF-IDF-AUTH-006.md) |
| RF-IDF-AUTH-007 | Login cancelado ou com falha | automatizado ⚠ revalidar (2 artefato(s)) | 4/4 | E2 2026-12-12 `623c7d3` Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-AUTH-007.md](autenticacao-google/RF-IDF-AUTH-007.md) |
| RF-IDF-AUTH-008 | Sair da conta | automatizado ⚠ revalidar (5 artefato(s)) | 6/6 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-008.md](autenticacao-google/RF-IDF-AUTH-008.md) |
| RF-IDF-AUTH-009 | Login no web-app | automatizado ⚠ revalidar (2 artefato(s)) | 3/3 | E3 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-AUTH-009.md](autenticacao-google/RF-IDF-AUTH-009.md) |
| RF-IDF-AUTH-010 | Excluir conta (item "Excluir conta" no perfil) | automatizado ⚠ revalidar (5 artefato(s)) | 19/19 | E5 2026-12-17 `1b6c0ce` Local macOS: swift test (iOS): passou | [RF-IDF-AUTH-010.md](autenticacao-google/RF-IDF-AUTH-010.md) |
| RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | automatizado ⚠ revalidar (1 artefato(s)) | 15/15 | E4 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-AUTH-011.md](autenticacao-google/RF-IDF-AUTH-011.md) |

### `cadastro-de-membros`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-MEMBRO-001 | Adicionar dependente (com aviso ao marcar "dependente", proposto) | automatizado ⚠ revalidar (2 artefato(s)) | 17/17 | E7 2026-12-17 `2d8cd11` Local macOS: swift test e capturas no simulador (iOS): passou | [RF-IDF-MEMBRO-001.md](cadastro-de-membros/RF-IDF-MEMBRO-001.md) |
| RF-IDF-MEMBRO-002 | Perfil do dependente | automatizado ⚠ revalidar (2 artefato(s)) | 4/4 | E5 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-MEMBRO-002.md](cadastro-de-membros/RF-IDF-MEMBRO-002.md) |
| RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do dependente | automatizado ⚠ revalidar (2 artefato(s)) | 4/4 | E5 2026-12-17 `f9d5452` Local macOS: Vitest, swift test e JVM (Gradle): passou | [RF-IDF-MEMBRO-003.md](cadastro-de-membros/RF-IDF-MEMBRO-003.md) |
| RF-IDF-MEMBRO-004 | Conta Google opcional do dependente | automatizado ⚠ revalidar (3 artefato(s)) | 11/11 | E6 2026-12-17 `2d8cd11` Local macOS: swift test e capturas no simulador (iOS): passou | [RF-IDF-MEMBRO-004.md](cadastro-de-membros/RF-IDF-MEMBRO-004.md) |
| RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | automatizado ⚠ revalidar (3 artefato(s)) | 13/13 | E7 2026-12-17 `2d8cd11` Local macOS: swift test e capturas no simulador (iOS): passou | [RF-IDF-MEMBRO-005.md](cadastro-de-membros/RF-IDF-MEMBRO-005.md) |
| RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | automatizado ⚠ revalidar (2 artefato(s)) | 5/5 | E9 2026-12-17 `1b6c0ce` Local macOS: swift test (iOS): passou | [RF-IDF-MEMBRO-006.md](cadastro-de-membros/RF-IDF-MEMBRO-006.md) |
| RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | automatizado ⚠ revalidar (2 artefato(s)) | 13/13 | E7 2026-12-17 `1b6c0ce` Local macOS: swift test (iOS): passou | [RF-IDF-MEMBRO-007.md](cadastro-de-membros/RF-IDF-MEMBRO-007.md) |
| RF-IDF-MEMBRO-008 | Perfil de membro adulto | em andamento ⚠ revalidar (9 artefato(s)) | 16/18 | E9 2026-12-18 `f166f30` Local (JVM, Gradle) no Mac: testDebugUnitTest e testMockDebugUnitTest de todos os módulos, com as capturas do Roborazzi: passou | [RF-IDF-MEMBRO-008.md](cadastro-de-membros/RF-IDF-MEMBRO-008.md) |
| RF-IDF-MEMBRO-009 | Editar nome de exibição | automatizado ⚠ revalidar (5 artefato(s)) | 13/13 | E5 2026-12-17 `2d8cd11` Local macOS: Vitest, swift test e capturas no simulador (iOS) e no Playwright (web): passou | [RF-IDF-MEMBRO-009.md](cadastro-de-membros/RF-IDF-MEMBRO-009.md) |
| RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | automatizado ⚠ revalidar (4 artefato(s)) | 14/14 | E7 2026-12-17 `879c7c6` Local macOS: Vitest, swift test e capturas no simulador (iOS): passou | [RF-IDF-MEMBRO-010.md](cadastro-de-membros/RF-IDF-MEMBRO-010.md) |
| RF-IDF-MEMBRO-011 | Idioma do app escolhido pelo usuário | em andamento | 31/31 | E3 2026-12-18 `f166f30` Local (JVM, Gradle) no Mac: testDebugUnitTest e testMockDebugUnitTest de todos os módulos, com as capturas do Roborazzi: passou | [RF-IDF-MEMBRO-011.md](cadastro-de-membros/RF-IDF-MEMBRO-011.md) |
| RF-IDF-MEMBRO-012 | Unidades de medida do usuário (modos simples e granular) | em andamento | 27/27 | E3 2026-12-18 `f166f30` Local (JVM, Gradle) no Mac: testDebugUnitTest e testMockDebugUnitTest de todos os módulos, com as capturas do Roborazzi: passou | [RF-IDF-MEMBRO-012.md](cadastro-de-membros/RF-IDF-MEMBRO-012.md) |

### `convites`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | automatizado ⚠ revalidar (1 artefato(s)) | 24/24 | E7 2026-12-17 `1b6c0ce` Local macOS: swift test (iOS): passou | [RF-IDF-CONVITE-001.md](convites/RF-IDF-CONVITE-001.md) |
| RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | automatizado | 10/10 | E7 2026-12-18 `89718c0` Local macOS: Gradle JVM e Roborazzi (Android), swift test e capturas no simulador (iOS), Vitest (web), Maestro no emulador Android e no simulador iOS contra dev: passou | [RF-IDF-CONVITE-002.md](convites/RF-IDF-CONVITE-002.md) |
| RF-IDF-CONVITE-003 | Membro pendente após compartilhar | automatizado ⚠ revalidar (2 artefato(s)) | 10/10 | E10 2026-12-17 `1b6c0ce` Local macOS: swift test (iOS): passou | [RF-IDF-CONVITE-003.md](convites/RF-IDF-CONVITE-003.md) |
| RF-IDF-CONVITE-004 | Abertura do link (app instalado ou não) | automatizado | 24/24 | E6 2026-12-17 `f9d5452` Local macOS: Vitest, swift test e JVM (Gradle): passou | [RF-IDF-CONVITE-004.md](convites/RF-IDF-CONVITE-004.md) |
| RF-IDF-CONVITE-005 | Validade e uso único do convite | automatizado ⚠ revalidar (2 artefato(s)) | 3/3 | E7 2026-12-17 `f9d5452` Local macOS: Vitest, swift test e JVM (Gradle): passou | [RF-IDF-CONVITE-005.md](convites/RF-IDF-CONVITE-005.md) |
| RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | automatizado | 6/6 | E11 2026-12-18 `89718c0` Local macOS: Gradle JVM e Roborazzi (Android), swift test e capturas no simulador (iOS), Vitest (web), Maestro no emulador Android e no simulador iOS contra dev: passou | [RF-IDF-CONVITE-006.md](convites/RF-IDF-CONVITE-006.md) |
| RF-IDF-CONVITE-007 | Cancelar convite pendente | automatizado ⚠ revalidar (3 artefato(s)) | 9/9 | E7 2026-12-17 `2d8cd11` Local macOS: Vitest, swift test e capturas no simulador (iOS) e no Playwright (web): passou | [RF-IDF-CONVITE-007.md](convites/RF-IDF-CONVITE-007.md) |
| RF-IDF-CONVITE-008 | Gerar novo convite após expirar | automatizado ⚠ revalidar (3 artefato(s)) | 4/4 | E7 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-CONVITE-008.md](convites/RF-IDF-CONVITE-008.md) |
| RF-IDF-CONVITE-009 | Tela de aceite: convite válido | automatizado | 8/8 | E6 2026-12-17 `f9d5452` Local macOS: Vitest, swift test e JVM (Gradle): passou | [RF-IDF-CONVITE-009.md](convites/RF-IDF-CONVITE-009.md) |
| RF-IDF-CONVITE-010 | Aceitar convite | automatizado ⚠ revalidar (1 artefato(s)) | 15/15 | E6 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-CONVITE-010.md](convites/RF-IDF-CONVITE-010.md) |
| RF-IDF-CONVITE-011 | Convite indisponível (expirado, usado, cancelado ou inexistente) | automatizado | 8/8 | E8 2026-12-17 `f9d5452` Local macOS: Vitest, swift test e JVM (Gradle): passou | [RF-IDF-CONVITE-011.md](convites/RF-IDF-CONVITE-011.md) |
| RF-IDF-CONVITE-012 | Convidado já é membro desta família | automatizado ⚠ revalidar (3 artefato(s)) | 4/4 | E5 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-012.md](convites/RF-IDF-CONVITE-012.md) |
| RF-IDF-CONVITE-013 | Convidado já é membro de outra família | automatizado ⚠ revalidar (1 artefato(s)) | 15/15 | E8 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-CONVITE-013.md](convites/RF-IDF-CONVITE-013.md) |
| RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | automatizado ⚠ revalidar (4 artefato(s)) | 14/14 | E10 2026-12-17 `2d8cd11` Local macOS: Vitest (web): passou | [RF-IDF-CONVITE-014.md](convites/RF-IDF-CONVITE-014.md) |
| RF-IDF-CONVITE-015 | Compartilhar convite no web-app | automatizado | 4/4 | E6 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-CONVITE-015.md](convites/RF-IDF-CONVITE-015.md) |

### `gestao-de-familia`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-FAMILIA-001 | Criar a primeira família | automatizado ⚠ revalidar (1 artefato(s)) | 12/12 | E8 2026-12-17 `b47abb5` dev: Playwright no Chromium: passou | [RF-IDF-FAMILIA-001.md](gestao-de-familia/RF-IDF-FAMILIA-001.md) |
| RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | automatizado ⚠ revalidar (4 artefato(s)) | 13/13 | E10 2026-12-17 `879c7c6` Local macOS: Vitest, swift test e capturas no simulador (iOS): passou | [RF-IDF-FAMILIA-002.md](gestao-de-familia/RF-IDF-FAMILIA-002.md) |
| RF-IDF-FAMILIA-003 | Nome da família | automatizado ⚠ revalidar (1 artefato(s)) | 9/9 | E10 2026-12-17 `2d8cd11` Local macOS: swift test e capturas no simulador (iOS): passou | [RF-IDF-FAMILIA-003.md](gestao-de-familia/RF-IDF-FAMILIA-003.md) |
| RF-IDF-FAMILIA-004 | Promover membro a administrador | automatizado ⚠ revalidar (5 artefato(s)) | 10/10 | E5 2026-12-17 `2d8cd11` Local macOS: Vitest, swift test e capturas no simulador (iOS) e no Playwright (web): passou | [RF-IDF-FAMILIA-004.md](gestao-de-familia/RF-IDF-FAMILIA-004.md) |
| RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | automatizado ⚠ revalidar (5 artefato(s)) | 10/10 | E5 2026-12-17 `2d8cd11` Local macOS: Vitest, swift test e capturas no simulador (iOS) e no Playwright (web): passou | [RF-IDF-FAMILIA-005.md](gestao-de-familia/RF-IDF-FAMILIA-005.md) |
| RF-IDF-FAMILIA-006 | Remover membro adulto | automatizado ⚠ revalidar (3 artefato(s)) | 24/24 | E9 2026-12-18 `b0d0a90` Maestro no emulador Android e no simulador iOS contra dev, Playwright contra o web-app de dev: passou | [RF-IDF-FAMILIA-006.md](gestao-de-familia/RF-IDF-FAMILIA-006.md) |
| RF-IDF-FAMILIA-007 | Remover perfil de dependente | automatizado ⚠ revalidar (2 artefato(s)) | 4/4 | E7 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-FAMILIA-007.md](gestao-de-familia/RF-IDF-FAMILIA-007.md) |
| RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | automatizado ⚠ revalidar (3 artefato(s)) | 18/18 | E7 2026-12-18 `cbdadb5` Local macOS: swift test e capturas no simulador (iOS), Gradle JVM, Roborazzi e Maestro no emulador Android contra dev, teclado do web no Playwright: passou | [RF-IDF-FAMILIA-008.md](gestao-de-familia/RF-IDF-FAMILIA-008.md) |

### `login-de-teste`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-TESTE-001 | Criar conta de teste por API | em andamento ⚠ revalidar (1 artefato(s)) | 12/12 | E2 2026-12-13 `e02ef58` Local macOS: Vitest (serviço de identidade e família, command-side: 115 testes): passou | [RF-IDF-TESTE-001.md](login-de-teste/RF-IDF-TESTE-001.md) |
| RF-IDF-TESTE-002 | Conta de teste entra pelo login de e-mail e senha do produto | em andamento ⚠ revalidar (17 artefato(s)) | 13/13 | E2 2026-12-13 `e02ef58` Local macOS: Vitest (serviço de identidade e família, command-side: 115 testes): passou | [RF-IDF-TESTE-002.md](login-de-teste/RF-IDF-TESTE-002.md) |
| RF-IDF-TESTE-003 | Contas de teste só em dev e só com o toggle ligado | em andamento ⚠ revalidar (6 artefato(s)) | 8/8 | E1 2026-12-13 `f13a346` Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-TESTE-003.md](login-de-teste/RF-IDF-TESTE-003.md) |
| RF-IDF-TESTE-004 | Apagar contas de teste | em andamento | 8/8 | E2 2026-12-13 `e02ef58` Local macOS: Vitest (serviço de identidade e família, command-side: 115 testes): passou | [RF-IDF-TESTE-004.md](login-de-teste/RF-IDF-TESTE-004.md) |

### `sobre-o-app`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-SOBRE-001 | Link "Sobre o app" na tela Família | automatizado ⚠ revalidar (4 artefato(s)) | 16/16 | E8 2026-12-18 `89ae828` Local macOS: JVM (Gradle, Robolectric e Roborazzi): passou | [RF-IDF-SOBRE-001.md](sobre-o-app/RF-IDF-SOBRE-001.md) |
| RF-IDF-SOBRE-002 | Tela Sobre o app | automatizado ⚠ revalidar (2 artefato(s)) | 17/17 | E5 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-SOBRE-002.md](sobre-o-app/RF-IDF-SOBRE-002.md) |
| RF-IDF-SOBRE-003 | Termos de Uso e Política de Privacidade a partir do app | automatizado ⚠ revalidar (2 artefato(s)) | 31/31 | E5 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-SOBRE-003.md](sobre-o-app/RF-IDF-SOBRE-003.md) |
| RF-IDF-SOBRE-004 | Licenças de código aberto | automatizado ⚠ revalidar (2 artefato(s)) | 19/19 | E5 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-SOBRE-004.md](sobre-o-app/RF-IDF-SOBRE-004.md) |
| RF-IDF-SOBRE-005 | Atribuições de dados e conteúdo | automatizado ⚠ revalidar (2 artefato(s)) | 16/16 | E5 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-SOBRE-005.md](sobre-o-app/RF-IDF-SOBRE-005.md) |
| RF-IDF-SOBRE-006 | Perguntas frequentes sobre as funcionalidades | automatizado ⚠ revalidar (2 artefato(s)) | 19/19 | E5 2026-12-17 `6d8a8cc` Local macOS: Vitest: passou | [RF-IDF-SOBRE-006.md](sobre-o-app/RF-IDF-SOBRE-006.md) |
