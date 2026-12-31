# 2026-12-31: menos publicações desnecessárias em dev

Coordenador, 2026-12-31 15:29 UTC (não é mensagem do Guilherme):

> Abra um PR com o patch `dec-2680-catalogo-de-textos.patch`, escrito pela thread "Reduzir o tempo das rodadas de jornadas" sobre 2d885955ce. Leia o patch antes de aplicar, siga o AGENTS.md, aplique com `git am -3` sobre a main atual e confira o que o autor afirma: a pasta do catálogo de textos sai do filtro de caminhos do deploy-dev.yml, e o que vai a dev usa os arquivos gerados, que continuam disparando o deploy.
> O PR registra a DEC-2680, que ajusta a DEC-1650, confirmada pelo Guilherme: ela deve estar como "a revisar". O PR fica aberto e NÃO entra na main sem o ok dele.

Guilherme, chat do projeto, 2026-12-31 15:33 UTC, em resposta à proposta de deixar de publicar dev quando muda só o arquivo de textos:

> 2. Pode sim pode definir como regra geral e não uma exceção
>
> O restante pode confirmar também

Coordenador, 2026-12-31 15:33 UTC: escrever a DEC-2680 como regra geral, confirmada, e levar no mesmo PR os outros caminhos que comprovadamente não mudam o que vai a dev.
