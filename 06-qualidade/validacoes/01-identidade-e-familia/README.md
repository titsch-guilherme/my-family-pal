---
id: VAL-MOD-IDF
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-11
---

# Validações — 01-identidade-e-familia

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 44 de 44 RFs; a revalidar: 0.

### `autenticacao-google`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-AUTH-001 | Splash padrão do sistema operacional | em andamento | 0/6 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-001.md](autenticacao-google/RF-IDF-AUTH-001.md) |
| RF-IDF-AUTH-002 | Tela de introdução | em andamento | 0/4 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-002.md](autenticacao-google/RF-IDF-AUTH-002.md) |
| RF-IDF-AUTH-003 | Entrar com conta Google | em andamento | 4/6 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-003.md](autenticacao-google/RF-IDF-AUTH-003.md) |
| RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | automatizado | 1/1 | E2 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-AUTH-004.md](autenticacao-google/RF-IDF-AUTH-004.md) |
| RF-IDF-AUTH-005 | Destino após o login | em andamento | 9/12 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-005.md](autenticacao-google/RF-IDF-AUTH-005.md) |
| RF-IDF-AUTH-006 | Sessão mantida entre aberturas | em andamento | 0/4 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-006.md](autenticacao-google/RF-IDF-AUTH-006.md) |
| RF-IDF-AUTH-007 | Login cancelado ou com falha | em andamento | 2/4 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-007.md](autenticacao-google/RF-IDF-AUTH-007.md) |
| RF-IDF-AUTH-008 | Sair da conta | em andamento | 3/6 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-008.md](autenticacao-google/RF-IDF-AUTH-008.md) |
| RF-IDF-AUTH-009 | Login no web-app | em andamento | 2/3 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-009.md](autenticacao-google/RF-IDF-AUTH-009.md) |
| RF-IDF-AUTH-010 | Excluir conta (item "Excluir conta" no perfil) | em andamento | 9/18 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-010.md](autenticacao-google/RF-IDF-AUTH-010.md) |
| RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | em andamento | 11/15 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-AUTH-011.md](autenticacao-google/RF-IDF-AUTH-011.md) |

### `cadastro-de-membros`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-MEMBRO-001 | Adicionar dependente (com aviso ao marcar "dependente", proposto) | em andamento | 7/12 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-001.md](cadastro-de-membros/RF-IDF-MEMBRO-001.md) |
| RF-IDF-MEMBRO-002 | Perfil do dependente | em andamento | 2/4 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-002.md](cadastro-de-membros/RF-IDF-MEMBRO-002.md) |
| RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do dependente | automatizado | 3/3 | E2 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-MEMBRO-003.md](cadastro-de-membros/RF-IDF-MEMBRO-003.md) |
| RF-IDF-MEMBRO-004 | Conta Google opcional do dependente | em andamento | 3/9 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-004.md](cadastro-de-membros/RF-IDF-MEMBRO-004.md) |
| RF-IDF-MEMBRO-005 | Uso do app pelo dependente com conta vinculada | em andamento | 4/12 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-005.md](cadastro-de-membros/RF-IDF-MEMBRO-005.md) |
| RF-IDF-MEMBRO-006 | Desvincular conta Google do dependente | automatizado | 4/4 | E3 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-MEMBRO-006.md](cadastro-de-membros/RF-IDF-MEMBRO-006.md) |
| RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | em andamento | 9/12 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-007.md](cadastro-de-membros/RF-IDF-MEMBRO-007.md) |
| RF-IDF-MEMBRO-008 | Perfil de membro adulto | automatizado | 8/8 | E3 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-MEMBRO-008.md](cadastro-de-membros/RF-IDF-MEMBRO-008.md) |
| RF-IDF-MEMBRO-009 | Editar nome de exibição | em andamento | 6/12 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-009.md](cadastro-de-membros/RF-IDF-MEMBRO-009.md) |
| RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | em andamento | 6/12 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-MEMBRO-010.md](cadastro-de-membros/RF-IDF-MEMBRO-010.md) |

### `convites`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | em andamento | 9/18 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-001.md](convites/RF-IDF-CONVITE-001.md) |
| RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | em andamento | 5/9 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-002.md](convites/RF-IDF-CONVITE-002.md) |
| RF-IDF-CONVITE-003 | Membro pendente após compartilhar | em andamento | 5/8 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-003.md](convites/RF-IDF-CONVITE-003.md) |
| RF-IDF-CONVITE-004 | Abertura do link (app instalado ou não) | em andamento | 6/18 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-004.md](convites/RF-IDF-CONVITE-004.md) |
| RF-IDF-CONVITE-005 | Validade e uso único do convite | automatizado | 3/3 | E2 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-CONVITE-005.md](convites/RF-IDF-CONVITE-005.md) |
| RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | automatizado | 5/5 | E4 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-CONVITE-006.md](convites/RF-IDF-CONVITE-006.md) |
| RF-IDF-CONVITE-007 | Cancelar convite pendente | em andamento | 5/8 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-007.md](convites/RF-IDF-CONVITE-007.md) |
| RF-IDF-CONVITE-008 | Gerar novo convite após expirar | automatizado | 4/4 | E3 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-CONVITE-008.md](convites/RF-IDF-CONVITE-008.md) |
| RF-IDF-CONVITE-009 | Tela de aceite: convite válido | em andamento | 3/6 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-009.md](convites/RF-IDF-CONVITE-009.md) |
| RF-IDF-CONVITE-010 | Aceitar convite | em andamento | 9/12 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-010.md](convites/RF-IDF-CONVITE-010.md) |
| RF-IDF-CONVITE-011 | Convite indisponível (expirado, usado, cancelado ou inexistente) | automatizado | 6/6 | E3 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-CONVITE-011.md](convites/RF-IDF-CONVITE-011.md) |
| RF-IDF-CONVITE-012 | Convidado já é membro desta família | automatizado | 4/4 | E3 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-CONVITE-012.md](convites/RF-IDF-CONVITE-012.md) |
| RF-IDF-CONVITE-013 | Convidado já é membro de outra família | automatizado | 12/12 | E3 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-CONVITE-013.md](convites/RF-IDF-CONVITE-013.md) |
| RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | em andamento | 3/9 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-CONVITE-014.md](convites/RF-IDF-CONVITE-014.md) |
| RF-IDF-CONVITE-015 | Compartilhar convite no web-app | automatizado | 4/4 | E2 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-CONVITE-015.md](convites/RF-IDF-CONVITE-015.md) |

### `gestao-de-familia`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-IDF-FAMILIA-001 | Criar a primeira família | em andamento | 8/12 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-001.md](gestao-de-familia/RF-IDF-FAMILIA-001.md) |
| RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | automatizado | 12/12 | E3 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-FAMILIA-002.md](gestao-de-familia/RF-IDF-FAMILIA-002.md) |
| RF-IDF-FAMILIA-003 | Nome da família | em andamento | 5/8 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-003.md](gestao-de-familia/RF-IDF-FAMILIA-003.md) |
| RF-IDF-FAMILIA-004 | Promover membro a administrador | em andamento | 5/8 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-004.md](gestao-de-familia/RF-IDF-FAMILIA-004.md) |
| RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | em andamento | 5/8 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-005.md](gestao-de-familia/RF-IDF-FAMILIA-005.md) |
| RF-IDF-FAMILIA-006 | Remover membro adulto | em andamento | 7/16 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-006.md](gestao-de-familia/RF-IDF-FAMILIA-006.md) |
| RF-IDF-FAMILIA-007 | Remover perfil de dependente | automatizado | 4/4 | E3 2026-12-11 `19af37a` Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS: passou | [RF-IDF-FAMILIA-007.md](gestao-de-familia/RF-IDF-FAMILIA-007.md) |
| RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | em andamento | 10/16 | E1 2026-12-09 `a75d4f4` Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS): passou | [RF-IDF-FAMILIA-008.md](gestao-de-familia/RF-IDF-FAMILIA-008.md) |
