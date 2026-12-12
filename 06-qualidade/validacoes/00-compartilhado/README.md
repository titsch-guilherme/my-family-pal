---
id: VAL-MOD-APP
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-12
---

# Validações — 00-compartilhado

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 15 de 15 RFs; a revalidar: 0.

### `dados-e-conexao`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-APP-DADOS-001 | Abrir com o que está guardado e atualizar sozinho | em andamento | 9/12 | E1 2026-12-12 `d7a7c44` Local (JVM, Gradle): passou | [RF-APP-DADOS-001.md](dados-e-conexao/RF-APP-DADOS-001.md) |
| RF-APP-DADOS-002 | Puxar para atualizar | em andamento | 18/24 | E2 2026-12-12 `14f79b3` Local (swift test, macOS): passou | [RF-APP-DADOS-002.md](dados-e-conexao/RF-APP-DADOS-002.md) |
| RF-APP-DADOS-003 | Sem conexão: a tela continua legível | em andamento | 9/12 | E1 2026-12-12 `d7a7c44` Local (JVM, Gradle): passou | [RF-APP-DADOS-003.md](dados-e-conexao/RF-APP-DADOS-003.md) |
| RF-APP-DADOS-004 | Sem conexão: ações da família ficam indisponíveis | em andamento | 9/12 | E1 2026-12-12 `d7a7c44` Local (JVM, Gradle): passou | [RF-APP-DADOS-004.md](dados-e-conexao/RF-APP-DADOS-004.md) |
| RF-APP-DADOS-005 | Preferências e trabalho em andamento sem conexão | em andamento | 0/3 | — | [RF-APP-DADOS-005.md](dados-e-conexao/RF-APP-DADOS-005.md) |

### `navegacao-principal`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-APP-NAV-001 | Destinos principais e ordem padrão | em andamento | 12/16 | E2 2026-12-12 `14f79b3` Local (JVM, Gradle): passou | [RF-APP-NAV-001.md](navegacao-principal/RF-APP-NAV-001.md) |
| RF-APP-NAV-002 | Forma da navegação pela largura da janela | em andamento | 15/20 | E2 2026-12-12 `14f79b3` Local (Vitest): passou | [RF-APP-NAV-002.md](navegacao-principal/RF-APP-NAV-002.md) |
| RF-APP-NAV-003 | Trocar de destino sem perder o lugar | em andamento | 12/16 | E2 2026-12-12 `14f79b3` Local (swift test, macOS): passou | [RF-APP-NAV-003.md](navegacao-principal/RF-APP-NAV-003.md) |
| RF-APP-NAV-004 | Destino atual visível e anunciado | em andamento | 8/12 | E2 2026-12-12 `14f79b3` Local (Vitest): passou | [RF-APP-NAV-004.md](navegacao-principal/RF-APP-NAV-004.md) |
| RF-APP-NAV-005 | Onde a navegação aparece e onde some | em andamento | 15/20 | E2 2026-12-12 `14f79b3` Local (swift test, macOS): passou | [RF-APP-NAV-005.md](navegacao-principal/RF-APP-NAV-005.md) |
| RF-APP-NAV-006 | Selo de atenção num destino | em andamento | 9/12 | E2 2026-12-12 `14f79b3` Local (Vitest): passou | [RF-APP-NAV-006.md](navegacao-principal/RF-APP-NAV-006.md) |
| RF-APP-NAV-007 | Seções dentro de um destino, com voltar entre seções | em andamento | 27/36 | E2 2026-12-12 `14f79b3` Local (swift test, macOS): passou | [RF-APP-NAV-007.md](navegacao-principal/RF-APP-NAV-007.md) |
| RF-APP-NAV-008 | Mesma navegação para o dependente | em andamento | 6/8 | E1 2026-12-12 `d7a7c44` Local (JVM, Gradle): passou | [RF-APP-NAV-008.md](navegacao-principal/RF-APP-NAV-008.md) |
| RF-APP-NAV-009 | Endereços no navegador e "voltar" | em andamento | 10/15 | E2 2026-12-12 `14f79b3` Local (Vitest): passou | [RF-APP-NAV-009.md](navegacao-principal/RF-APP-NAV-009.md) |
| RF-APP-NAV-010 | Ordem dos destinos configurável e item "Mais" | em andamento | 24/32 | E2 2026-12-12 `14f79b3` Local (Vitest): passou | [RF-APP-NAV-010.md](navegacao-principal/RF-APP-NAV-010.md) |
