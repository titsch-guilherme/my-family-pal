---
id: VAL-MOD-IDF
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-13
---

# Validações — 01-identidade-e-familia

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 54 de 63 RFs; a revalidar: 10.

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
| RF-IDF-AUTH-002 | Tela de introdução | automatizado ⚠ revalidar (1 artefato(s)) | 4/4 | E2 2026-12-12 `623c7d3` Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-AUTH-002.md](autenticacao-google/RF-IDF-AUTH-002.md) |
| RF-IDF-AUTH-003 | Entrar com conta Google | automatizado ⚠ revalidar (2 artefato(s)) | 6/6 | E4 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-AUTH-003.md](autenticacao-google/RF-IDF-AUTH-003.md) |
| RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | automatizado | 1/1 | E4 2026-12-12 `ceb5d6c` Local macOS: Vitest (serviço command-side 92 e query-side 41; web-app 159): passou | [RF-IDF-AUTH-004.md](autenticacao-google/RF-IDF-AUTH-004.md) |
| RF-IDF-AUTH-005 | Destino após o login | automatizado | 12/12 | E4 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-AUTH-005.md](autenticacao-google/RF-IDF-AUTH-005.md) |
| RF-IDF-AUTH-006 | Sessão mantida entre aberturas | verificado em dev | 17/17 | E8 2026-12-14 `2003d0c` prod (`https://my-family-pal.com/app/`), depois do deploy-prod 49197444371: teste manual do Guilherme com a conta dele, C03 web (link direto `/app/workouts/new?ex=back-squat` numa aba nova, logado, abre sem o login): passou | [RF-IDF-AUTH-006.md](autenticacao-google/RF-IDF-AUTH-006.md) |
| RF-IDF-AUTH-007 | Login cancelado ou com falha | automatizado | 4/4 | E2 2026-12-12 `623c7d3` Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-AUTH-007.md](autenticacao-google/RF-IDF-AUTH-007.md) |
| RF-IDF-AUTH-008 | Sair da conta | automatizado | 6/6 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-008.md](autenticacao-google/RF-IDF-AUTH-008.md) |
| RF-IDF-AUTH-009 | Login no web-app | automatizado ⚠ revalidar (1 artefato(s)) | 3/3 | E3 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-AUTH-009.md](autenticacao-google/RF-IDF-AUTH-009.md) |
| RF-IDF-AUTH-010 | Excluir conta (item "Excluir conta" no perfil) | automatizado | 18/18 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-010.md](autenticacao-google/RF-IDF-AUTH-010.md) |
| RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | automatizado | 15/15 | E4 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-AUTH-011.md](autenticacao-google/RF-IDF-AUTH-011.md) |

### `cadastro-de-membros`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-MEMBRO-001 | Adicionar dependente (com aviso ao marcar "dependente", proposto) | automatizado | 16/16 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-001.md](cadastro-de-membros/RF-IDF-MEMBRO-001.md) |
| RF-IDF-MEMBRO-002 | Perfil do dependente | automatizado | 4/4 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-002.md](cadastro-de-membros/RF-IDF-MEMBRO-002.md) |
| RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do dependente | automatizado | 4/4 | E4 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-003.md](cadastro-de-membros/RF-IDF-MEMBRO-003.md) |
| RF-IDF-MEMBRO-004 | Conta Google opcional do dependente | automatizado | 9/9 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-004.md](cadastro-de-membros/RF-IDF-MEMBRO-004.md) |
| RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | automatizado | 12/12 | E4 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-MEMBRO-005.md](cadastro-de-membros/RF-IDF-MEMBRO-005.md) |
| RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | automatizado | 4/4 | E5 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-006.md](cadastro-de-membros/RF-IDF-MEMBRO-006.md) |
| RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | automatizado | 12/12 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-007.md](cadastro-de-membros/RF-IDF-MEMBRO-007.md) |
| RF-IDF-MEMBRO-008 | Perfil de membro adulto | automatizado | 8/8 | E5 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-008.md](cadastro-de-membros/RF-IDF-MEMBRO-008.md) |
| RF-IDF-MEMBRO-009 | Editar nome de exibição | automatizado | 12/12 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-009.md](cadastro-de-membros/RF-IDF-MEMBRO-009.md) |
| RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | automatizado | 12/12 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-010.md](cadastro-de-membros/RF-IDF-MEMBRO-010.md) |

### `convites`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | automatizado | 18/18 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-001.md](convites/RF-IDF-CONVITE-001.md) |
| RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | automatizado | 9/9 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-002.md](convites/RF-IDF-CONVITE-002.md) |
| RF-IDF-CONVITE-003 | Membro pendente após compartilhar | automatizado ⚠ revalidar (1 artefato(s)) | 8/8 | E5 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-CONVITE-003.md](convites/RF-IDF-CONVITE-003.md) |
| RF-IDF-CONVITE-004 | Abertura do link (app instalado ou não) | automatizado | 24/24 | E4 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-004.md](convites/RF-IDF-CONVITE-004.md) |
| RF-IDF-CONVITE-005 | Validade e uso único do convite | automatizado ⚠ revalidar (1 artefato(s)) | 3/3 | E5 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-CONVITE-005.md](convites/RF-IDF-CONVITE-005.md) |
| RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | automatizado | 5/5 | E6 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-006.md](convites/RF-IDF-CONVITE-006.md) |
| RF-IDF-CONVITE-007 | Cancelar convite pendente | automatizado | 8/8 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-007.md](convites/RF-IDF-CONVITE-007.md) |
| RF-IDF-CONVITE-008 | Gerar novo convite após expirar | automatizado | 4/4 | E5 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-008.md](convites/RF-IDF-CONVITE-008.md) |
| RF-IDF-CONVITE-009 | Tela de aceite: convite válido | automatizado | 8/8 | E4 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-009.md](convites/RF-IDF-CONVITE-009.md) |
| RF-IDF-CONVITE-010 | Aceitar convite | automatizado | 12/12 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-010.md](convites/RF-IDF-CONVITE-010.md) |
| RF-IDF-CONVITE-011 | Convite indisponível (expirado, usado, cancelado ou inexistente) | automatizado | 8/8 | E6 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-011.md](convites/RF-IDF-CONVITE-011.md) |
| RF-IDF-CONVITE-012 | Convidado já é membro desta família | automatizado | 4/4 | E5 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-012.md](convites/RF-IDF-CONVITE-012.md) |
| RF-IDF-CONVITE-013 | Convidado já é membro de outra família | automatizado | 12/12 | E5 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-013.md](convites/RF-IDF-CONVITE-013.md) |
| RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | automatizado | 9/9 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-014.md](convites/RF-IDF-CONVITE-014.md) |
| RF-IDF-CONVITE-015 | Compartilhar convite no web-app | automatizado | 4/4 | E4 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-015.md](convites/RF-IDF-CONVITE-015.md) |

### `gestao-de-familia`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-FAMILIA-001 | Criar a primeira família | automatizado | 12/12 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-001.md](gestao-de-familia/RF-IDF-FAMILIA-001.md) |
| RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | automatizado ⚠ revalidar (1 artefato(s)) | 12/12 | E6 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-FAMILIA-002.md](gestao-de-familia/RF-IDF-FAMILIA-002.md) |
| RF-IDF-FAMILIA-003 | Nome da família | automatizado ⚠ revalidar (1 artefato(s)) | 8/8 | E5 2026-12-13 `279e414` Local macOS: Vitest (serviço command-side 94 e query-side 44; web-app family 121, account 17, shell 65, ui-web 49), Gradle JVM e Roborazzi (Android), swift test (iOS core 57, family 116, account 23) e snapshots (106); capturas do módulo refeitas no web, Android e iOS: passou | [RF-IDF-FAMILIA-003.md](gestao-de-familia/RF-IDF-FAMILIA-003.md) |
| RF-IDF-FAMILIA-004 | Promover membro a administrador | automatizado | 8/8 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-004.md](gestao-de-familia/RF-IDF-FAMILIA-004.md) |
| RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | automatizado | 8/8 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-005.md](gestao-de-familia/RF-IDF-FAMILIA-005.md) |
| RF-IDF-FAMILIA-006 | Remover membro adulto | automatizado | 16/16 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-006.md](gestao-de-familia/RF-IDF-FAMILIA-006.md) |
| RF-IDF-FAMILIA-007 | Remover perfil de dependente | automatizado | 4/4 | E5 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-007.md](gestao-de-familia/RF-IDF-FAMILIA-007.md) |
| RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | automatizado | 16/16 | E3 2026-12-13 `94167b3` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-008.md](gestao-de-familia/RF-IDF-FAMILIA-008.md) |

### `login-de-teste`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-TESTE-001 | Criar conta de teste por API | em andamento ⚠ revalidar (1 artefato(s)) | 8/8 | E1 2026-12-13 `f13a346` Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-TESTE-001.md](login-de-teste/RF-IDF-TESTE-001.md) |
| RF-IDF-TESTE-002 | Conta de teste entra pelo login de e-mail e senha do produto | em andamento ⚠ revalidar (13 artefato(s)) | 12/12 | E1 2026-12-13 `f13a346` Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-TESTE-002.md](login-de-teste/RF-IDF-TESTE-002.md) |
| RF-IDF-TESTE-003 | Contas de teste só em dev e só com o toggle ligado | em andamento ⚠ revalidar (6 artefato(s)) | 8/8 | E1 2026-12-13 `f13a346` Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-TESTE-003.md](login-de-teste/RF-IDF-TESTE-003.md) |
| RF-IDF-TESTE-004 | Apagar contas de teste | em andamento | 6/6 | E1 2026-12-13 `f13a346` Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-TESTE-004.md](login-de-teste/RF-IDF-TESTE-004.md) |

### `sobre-o-app`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-SOBRE-001 | Link "Sobre o app" na tela Família | automatizado | 16/16 | E5 2026-12-14 `5e94db9` Local macOS (Roborazzi na JVM, swift-snapshot-testing no simulador, Playwright): passou | [RF-IDF-SOBRE-001.md](sobre-o-app/RF-IDF-SOBRE-001.md) |
| RF-IDF-SOBRE-002 | Tela Sobre o app | automatizado | 17/17 | E4 2026-12-14 `b0c6758` Local macOS (JVM Gradle, swift test, Vitest): passou | [RF-IDF-SOBRE-002.md](sobre-o-app/RF-IDF-SOBRE-002.md) |
| RF-IDF-SOBRE-003 | Termos de Uso e Política de Privacidade a partir do app | automatizado | 31/31 | E4 2026-12-14 `b0c6758` Local macOS (JVM Gradle, swift test, Vitest): passou | [RF-IDF-SOBRE-003.md](sobre-o-app/RF-IDF-SOBRE-003.md) |
| RF-IDF-SOBRE-004 | Licenças de código aberto | automatizado | 19/19 | E4 2026-12-14 `b0c6758` Local macOS (JVM Gradle, swift test, Vitest): passou | [RF-IDF-SOBRE-004.md](sobre-o-app/RF-IDF-SOBRE-004.md) |
| RF-IDF-SOBRE-005 | Atribuições de dados e conteúdo | automatizado | 16/16 | E4 2026-12-14 `b0c6758` Local macOS (JVM Gradle, swift test, Vitest): passou | [RF-IDF-SOBRE-005.md](sobre-o-app/RF-IDF-SOBRE-005.md) |
| RF-IDF-SOBRE-006 | Perguntas frequentes sobre as funcionalidades | automatizado | 19/19 | E4 2026-12-14 `b0c6758` Local macOS (JVM Gradle, swift test, Vitest): passou | [RF-IDF-SOBRE-006.md](sobre-o-app/RF-IDF-SOBRE-006.md) |
