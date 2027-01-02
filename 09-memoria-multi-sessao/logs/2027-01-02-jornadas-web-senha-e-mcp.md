---
status: ativo
data: 2027-01-02
resumo: "Jornadas do site: senha, outra IA, termos e mais sete casos da página pública (DIV-2880, 2884 e 2885 provadas)"
pedido: 98-prompt/2027-01-02-jornadas-web-senha-e-mcp.md
---

# 2027-01-02: jornadas do site para senha, outra IA e página pública

- **Senha (`01/08`):** `RF-IDF-SENHA-001` C01, `-003` C07 e `-007` C01, C03 e C04. Trocar a senha encerra a sessão do outro navegador, a antiga deixa de entrar e a nova entra.
- **Outra IA (`04/05`):** `RF-IA-MCP-010` C02, C04 e C05. Cada app novo é um cliente que se registra sozinho no servidor MCP de dev. A `DIV-2880` está provada: permitir num navegador e recusar no outro não diz mais "Pedido recusado". O prazo que passa com a tela aberta fica nos testes do módulo.
- **Trocas seguidas:** a primeira versão da `01/08` achou a `DIV-2885` (trocar a senha derrubava a própria sessão em 2 de 5 tentativas). Com o PR 1281 em dev, 20 trocas em quatro rodadas mantiveram a sessão. A jornada faz cinco seguidas: a sexta é recusada pelo limite do Cognito (429, "Muitas tentativas").
- **Página pública (`06/01`):** sete casos novos, com os textos do PR 1287: `RF-LND-INICIO-001`, `-007` e `-009` C01, `RF-LND-RECURSOS-001` C01 e C03, `-002` e `-005` C01.
- **Termos (`06/03`):** `RF-LND-LEGAL-003` C02; a versão pedida no aceite é a que a página mostra como vigente.
- **Falta na página pública:** três casos só existem no modo lançamento (`modulo-escondido`); cinco seguem a cobrir, porque a condição deles não existe hoje (`LEGAL-003` C03, `LEGAL-005` C02 e C03, `INICIO-004` C02, `INICIO-006` C02).
- **Falta no 01:** os dois casos em que o assistente muda idioma e unidades.
