---
id: VAL-MOD-APP
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-13
---

# Validações — 00-compartilhado

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 15 de 15 RFs; a revalidar: 14.

### `dados-e-conexao`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-APP-DADOS-001 | Abrir com o que está guardado e atualizar sozinho | automatizado ⚠ revalidar (1 artefato(s)) | 9/9 | E2 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-DADOS-001.md](dados-e-conexao/RF-APP-DADOS-001.md) |
| RF-APP-DADOS-002 | Puxar para atualizar | automatizado ⚠ revalidar (1 artefato(s)) | 18/18 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-DADOS-002.md](dados-e-conexao/RF-APP-DADOS-002.md) |
| RF-APP-DADOS-003 | Sem conexão: a tela continua legível | automatizado ⚠ revalidar (1 artefato(s)) | 9/9 | E2 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-DADOS-003.md](dados-e-conexao/RF-APP-DADOS-003.md) |
| RF-APP-DADOS-004 | Sem conexão: ações da família ficam indisponíveis | automatizado ⚠ revalidar (1 artefato(s)) | 9/9 | E2 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-DADOS-004.md](dados-e-conexao/RF-APP-DADOS-004.md) |
| RF-APP-DADOS-005 | Preferências e trabalho em andamento sem conexão | em andamento | 0/3 | — | [RF-APP-DADOS-005.md](dados-e-conexao/RF-APP-DADOS-005.md) |

### `navegacao-principal`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-APP-NAV-001 | Destinos principais e ordem padrão | automatizado ⚠ revalidar (3 artefato(s)) | 12/12 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-001.md](navegacao-principal/RF-APP-NAV-001.md) |
| RF-APP-NAV-002 | Forma da navegação pela largura da janela | automatizado ⚠ revalidar (3 artefato(s)) | 15/15 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-002.md](navegacao-principal/RF-APP-NAV-002.md) |
| RF-APP-NAV-003 | Trocar de destino sem perder o lugar | automatizado ⚠ revalidar (3 artefato(s)) | 12/12 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-003.md](navegacao-principal/RF-APP-NAV-003.md) |
| RF-APP-NAV-004 | Destino atual visível e anunciado | em andamento ⚠ revalidar (3 artefato(s)) | 11/14 | E4 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-004.md](navegacao-principal/RF-APP-NAV-004.md) |
| RF-APP-NAV-005 | Onde a navegação aparece e onde some | automatizado ⚠ revalidar (3 artefato(s)) | 15/15 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-005.md](navegacao-principal/RF-APP-NAV-005.md) |
| RF-APP-NAV-006 | Selo de atenção num destino | automatizado ⚠ revalidar (3 artefato(s)) | 9/9 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-006.md](navegacao-principal/RF-APP-NAV-006.md) |
| RF-APP-NAV-007 | Seções dentro de um destino, com voltar entre seções | automatizado ⚠ revalidar (5 artefato(s)) | 27/27 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-007.md](navegacao-principal/RF-APP-NAV-007.md) |
| RF-APP-NAV-008 | Mesma navegação para o dependente | automatizado ⚠ revalidar (3 artefato(s)) | 6/6 | E2 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-008.md](navegacao-principal/RF-APP-NAV-008.md) |
| RF-APP-NAV-009 | Endereços no navegador e "voltar" | automatizado ⚠ revalidar (3 artefato(s)) | 10/10 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-009.md](navegacao-principal/RF-APP-NAV-009.md) |
| RF-APP-NAV-010 | Ordem dos destinos configurável e item "Mais" | automatizado ⚠ revalidar (3 artefato(s)) | 24/24 | E3 2026-12-12 `338c0cf` Local (JVM e Gradle; swift test; Vitest; Maestro no emulador Android e no simulador iOS): passou | [RF-APP-NAV-010.md](navegacao-principal/RF-APP-NAV-010.md) |
