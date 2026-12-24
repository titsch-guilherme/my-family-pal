---
id: GOV-DECISOES-DE-IMPLEMENTACAO
status: proposto
deriva_de: [AGENTS.md, 08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md]
afeta: [.claude/skills, 05-design, 06-qualidade/auditorias-de-desenvolvimento, 11-especificacoes, codigo/apps]
atualizado: 2026-12-23
---

# Decisões de implementação

**Cada decisão fica no arquivo dela, em [`decisoes/`](decisoes)** (`decisoes/DEC-1360.md`), desde a `DEC-1360`. Este arquivo guarda as regras do registro. Para procurar: `python3 -I 08-governanca/_ferramentas/registros.py listar DEC <texto>`, ou o índice [`../decisoes-vigentes.md`](../decisoes-vigentes.md).

Registro único das decisões que o responsável toma **durante a implementação** sobre como fazer (qual protótipo vale, como medir, o que é nativo, onde trabalhar). Ele existe para que cada thread não precise receber a mesma decisão por repasse (atrito A13 da [análise de 2026-12-11](2026-12-11-analise-vai-e-volta-modulos-01-e-06.md), item BKL-017 do backlog).

## Regras

- **Quem escreve:** a thread que recebe a decisão do responsável, **no mesmo turno** (`AGENTS.md`, seção 7, regra 16). Um arquivo por decisão, com o próximo número livre da faixa da thread: `python3 -I 08-governanca/_ferramentas/registros.py novo DEC DEC-NNN "<data>" "<decisão>" "<onde vale>" "<origem>" "vigente" "<vida>"`. Números nunca são reutilizados; a CI recusa id repetido (`registros.py verificar`).
- **Só decisão do responsável.** Proposta de agente não entra aqui; entra como `proposto` na casa do artefato ou como pergunta em `../backlog/perguntas-em-aberto.md`.
- **Quem lê:** toda skill que implementa, revisa ou audita (`/implementar-rf`, `/sincronizar-prototipo`, `/auditar-desenvolvimento`, `/revisar-requisito`) lê este registro antes de começar.
- **Desce para a casa do artefato.** Se a decisão muda requisito, design, regra do roteiro de captura ou arquitetura, a mudança é feita lá também, pelo fluxo normal (`AGENTS.md`, seção 4). A coluna "Onde vale" aponta para lá. Este registro não substitui ADR, ata nem rodada de revisão.
- **Perene ou temporária (coluna "Vida").** `perene` é regra que as próximas threads seguem e que não tem data para acabar: vale até ser substituída. `temporária até <gatilho>` vale enquanto algo não acontece (transição, "por enquanto", ADR adiado) ou só registra como um PR ou lote foi feito. Gatilhos: `PR NNN mergeado`, `ADR-NNNN aprovado`, uma data `AAAA-MM-DD` (conferidos pela ferramenta) ou uma condição em texto, como `módulo 03 fechado` (informada com `--cumprido`). Na dúvida, `perene`. O que só descreve um PR vai, de preferência, para a descrição do PR, e não para este registro.
- **Substituir, não editar.** Uma decisão que muda ganha arquivo novo, que diz `substitui DEC-NNN`, e a antiga recebe `substituída por DEC-MMM` na coluna "Situação". Se a substituição é parcial, a nova repete o que continua valendo, para a antiga sair inteira.
- **Arquivar.** `python3 08-governanca/atas-e-decisoes/decisoes.py arquivar [--cumprido "<condição>"]` move para [`arquivo/decisoes-arquivadas.md`](arquivo/decisoes-arquivadas.md) as temporárias com gatilho atingido e as substituídas, e regera o índice [`../decisoes-vigentes.md`](../decisoes-vigentes.md). Quem fecha um módulo ou cumpre uma condição roda o comando com `--cumprido`. `decisoes.py verificar` confere a coluna.

## Sem decisão (não implementar até decidir)

| Item | O que falta | Onde |
|---|---|---|
| APP-P-06 | Avatar "G" no pé do NavigationRail, que aparece no FamiliaAdaptativa | `01-requisitos-funcionais/00-compartilhado` (pergunta local) |
