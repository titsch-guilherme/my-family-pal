---
id: VAL-MOD-APP
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-16
---

# Validações — 00-compartilhado

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 18 de 18 RFs; a revalidar: 14.

### `dados-e-conexao`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-APP-DADOS-001 | Abrir com o que está guardado e atualizar sozinho | automatizado ⚠ revalidar (4 artefato(s)) | 26/26 | E6 2026-12-14 `bdaa054` Local (swift test, macOS): passou | [RF-APP-DADOS-001.md](dados-e-conexao/RF-APP-DADOS-001.md) |
| RF-APP-DADOS-002 | Puxar para atualizar | automatizado ⚠ revalidar (3 artefato(s)) | 18/18 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-DADOS-002.md](dados-e-conexao/RF-APP-DADOS-002.md) |
| RF-APP-DADOS-003 | Sem conexão: a tela continua legível | automatizado ⚠ revalidar (3 artefato(s)) | 11/11 | E3 2026-12-14 `1ad8d99` Local (JVM e Gradle; swift test no macOS): passou | [RF-APP-DADOS-003.md](dados-e-conexao/RF-APP-DADOS-003.md) |
| RF-APP-DADOS-004 | Sem conexão: ações da família ficam indisponíveis | automatizado ⚠ revalidar (3 artefato(s)) | 12/12 | E3 2026-12-14 `1ad8d99` Local (JVM e Gradle; swift test no macOS): passou | [RF-APP-DADOS-004.md](dados-e-conexao/RF-APP-DADOS-004.md) |
| RF-APP-DADOS-005 | Preferências e trabalho em andamento sem conexão | em andamento | 0/3 | — | [RF-APP-DADOS-005.md](dados-e-conexao/RF-APP-DADOS-005.md) |
| RF-APP-DADOS-006 | Voltar de uma criação atualiza a tela de origem | em andamento | 28/28 | E6 2026-12-14 `bdaa054` Local (swift test, macOS): passou | [RF-APP-DADOS-006.md](dados-e-conexao/RF-APP-DADOS-006.md) |

### `navegacao-principal`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-APP-NAV-001 | Destinos principais e ordem padrão | automatizado ⚠ revalidar (5 artefato(s)) | 12/12 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-001.md](navegacao-principal/RF-APP-NAV-001.md) |
| RF-APP-NAV-002 | Forma da navegação pela largura da janela | automatizado ⚠ revalidar (5 artefato(s)) | 16/16 | E4 2026-12-14 `1ad8d99` Local (JVM e Gradle; swift test no macOS): passou | [RF-APP-NAV-002.md](navegacao-principal/RF-APP-NAV-002.md) |
| RF-APP-NAV-003 | Trocar de destino sem perder o lugar | automatizado ⚠ revalidar (5 artefato(s)) | 12/12 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-003.md](navegacao-principal/RF-APP-NAV-003.md) |
| RF-APP-NAV-004 | Destino atual visível e anunciado | em andamento ⚠ revalidar (5 artefato(s)) | 11/14 | E4 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-004.md](navegacao-principal/RF-APP-NAV-004.md) |
| RF-APP-NAV-005 | Onde a navegação aparece e onde some | automatizado ⚠ revalidar (5 artefato(s)) | 15/15 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-005.md](navegacao-principal/RF-APP-NAV-005.md) |
| RF-APP-NAV-006 | Selo de atenção num destino | automatizado ⚠ revalidar (5 artefato(s)) | 13/13 | E4 2026-12-14 `1ad8d99` Local (JVM e Gradle; swift test no macOS): passou | [RF-APP-NAV-006.md](navegacao-principal/RF-APP-NAV-006.md) |
| RF-APP-NAV-007 | Seções dentro de um destino, com voltar entre seções | automatizado ⚠ revalidar (7 artefato(s)) | 27/27 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-007.md](navegacao-principal/RF-APP-NAV-007.md) |
| RF-APP-NAV-008 | Mesma navegação para o dependente | automatizado ⚠ revalidar (5 artefato(s)) | 6/6 | E2 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-008.md](navegacao-principal/RF-APP-NAV-008.md) |
| RF-APP-NAV-009 | Endereços no navegador e "voltar" | automatizado ⚠ revalidar (5 artefato(s)) | 10/10 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-009.md](navegacao-principal/RF-APP-NAV-009.md) |
| RF-APP-NAV-010 | Ordem dos destinos configurável e item "Mais" | automatizado ⚠ revalidar (5 artefato(s)) | 24/24 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-010.md](navegacao-principal/RF-APP-NAV-010.md) |

### `teclado-e-folhas`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-APP-TELA-001 | Teclado aberto: campo e ação principal visíveis | em andamento | 5/10 | E1 2026-12-16 `ba562c1` Local (Vitest): passou | [RF-APP-TELA-001.md](teclado-e-folhas/RF-APP-TELA-001.md) |
| RF-APP-TELA-002 | Folha que fecha ao arrastar e acompanha o teclado | em andamento | 7/14 | E1 2026-12-16 `ba562c1` Local (Vitest): passou | [RF-APP-TELA-002.md](teclado-e-folhas/RF-APP-TELA-002.md) |
