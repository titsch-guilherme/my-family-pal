---
status: ativo
atualizado: 2026-12-25
---

# Assistente (módulo 04): estado em 2026-12-25, 04:15 UTC

Nenhum PR aberto. O serviço e o web estão na `main` e visíveis em dev.

| Item | Situação | Próximo passo |
|---|---|---|
| Modelo real em dev | O Bedrock está bloqueado pela AWS na conta `mfp-dev` (chamado 179807689300459) | Quando liberar: sonda, filtro, streaming, custo por pedido, leitura de foto, idioma dos alimentos e onças, e as jornadas E2E |
| Conversa em texto no Android | Código, testes e 30 capturas na branch `claude/project-thread-57c91z`, sem PR | Registros de validação, portão e PR |
| Cartões e modo treino no Android | Não começou | Depois da conversa |
| Assistente no iPhone | Não começou | Depois do Android, no Mac |
| Jornadas E2E | Branch `claude/assistente-e2e`, nunca rodada | Espera o modelo |
| Rodada r21 de requisitos | Itens reunidos na memória do projeto | Gerar a rodada; inclui ajustes nas ADR-0053, 0054, 0063, 0007 e 0033 |
| Hash da CAP-IA-FERRAMENTAS | A coluna gerada de requisitos derruba a aprovação | Ver a pergunta em [01-decisoes-a-revisar.md](01-decisoes-a-revisar.md) |
| Histórico de quem está bloqueado | O PR 666, na `main`, passou a recusar também as próprias conversas (pendência do PR 632) | Provar em dev |
| Ditado e foto | Na `main`, sem prova com microfone num Chrome real, HEIC, Safari e Firefox | Provar em dev |

Antes de prod: liberar o Bedrock em `mfp-prod`, WAF, jornadas E2E, trilha imutável (RNF-OBS-007) e as duas decisões sobre as conversas enviadas à equipe.
