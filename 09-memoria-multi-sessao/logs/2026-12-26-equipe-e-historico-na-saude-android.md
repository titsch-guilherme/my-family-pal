---
status: ativo
data: 2026-12-26
resumo: "Android mostra a equipe como autora de plano e de registro, e o progresso lê o histórico do próprio objetivo"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Equipe e histórico na Saúde do Android

- O plano montado pela equipe mostra "Equipe My Family Pal" em "montado por", também no plano por dia da semana; antes, só o plano por estrutura dizia quem montou (RF-SAU-TREINO-008, par do PR 801 no serviço e no web).
- "Registrado por" no progresso segue a mesma regra; quem saiu da família não aparece como id.
- O progresso de um objetivo pede ao serviço o histórico com `goalId` (RF-SAU-PROGRESSO-002); o registro de onde o objetivo partiu não aparece mais duas vezes no gráfico (DIV-175, corrigida).
- A avaliação corporal só mostra o resultado depois de gravar todas as medidas e a estimativa (DIV-237).
- DIV-165 e DIV-230 seguem abertas para o iPhone; a DIV-230 pede repetir a jornada `03/07` no aparelho.
- RF-SAU-PROGRESSO-005: o contrato do evento, a tela Progresso e o Card mudaram desde a última validação. O serviço, o web e o Android rodaram de novo aqui; no iPhone vale a rodada do PR 598, posterior às três mudanças.
