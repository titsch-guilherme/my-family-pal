---
status: ativo
data: 2027-01-01
resumo: "Quatro jornadas E2E do web de Tarefas e calendário, com os 80 cenários do web na matriz, e cinco jornadas de 00 e 07 com sete destinos; as nove passaram contra o site publicado de dev"
pedido: 98-prompt/2027-01-01-jornadas-web-de-tarefas.md
---

# 2027-01-01: jornadas E2E do web de Tarefas e calendário

- Quatro jornadas em `codigo/e2e-web/journeys/08-tarefas-e-calendario`: quadro e rotinas; tarefas domésticas e caixa; estrelas e dependente com conta; calendário e agendas por link. O apoio comum está em `support/tasks.mjs`.
- Matriz `cobertura-e2e.json` do módulo: web 80 de 80 cenários. Os 160 do Android e do iPhone seguem `a-cobrir`, porque os apps ainda não têm o módulo.
- **Como rodaram:** as quatro passaram juntas, em série e com contas de teste, com o web-app construído do código da rodada r11 (PR 1152) e servido localmente, sobre a API, o Cognito e os serviços reais de dev. **Não rodaram contra o site publicado de dev**, que esconde o módulo (`DEC-1257`, `webApp.hiddenModules`).
- **Falta:** rodar as quatro contra `https://dev.my-family-pal.com/app/` depois do PR que mostra o módulo em dev. Até lá elas falham lá, logo ao procurar o destino Tarefas.
- **Achado, sem corrigir:** logo depois de salvar um modelo na caixa, tocar nele de imediato abre o formulário com os valores antigos, porque `TaskFormPage` guarda o primeiro modelo que recebe. Quem for muito rápido pode criar a tarefa com o ícone antigo.
- Um dia futuro não mostra as tarefas sem data: é o que diz a RN-TAR-QUADRO-005, e a jornada confere isso.
- **Sete destinos:** com Tarefas e Calendário à vista, mudam as jornadas 00/01, 00/02, 07/01 e 07/03, que esperavam cinco. Rodaram do mesmo jeito, com o módulo à vista, e passaram. A 07/03 passa a provar também os atalhos padrão (ATALHO-003 C01) e o Início sem atalhos (ATALHO-001 C03).
- **Casos que o web de dev deixa de alcançar:** RF-APP-NAV-010 C04 e RF-INI-ATALHO-003 C02, "Cinco destinos ou menos", e RF-INI-RESUMO-006 C01, "Módulos futuros não aparecem". Viram `nao-coberto` com o motivo `modulo-escondido`; os testes de componente continuam.
- **Dois defeitos antigos da jornada 07/02:** ela falhava na semana que passa de um mês para o outro ("28 de dezembro a 3 de janeiro") e quando a soma das refeições chegava a 1.802 kcal em vez de 1.801. Corrigidos no teste; o app estava certo.
- **Para a próxima rodada do 07:** a tabela do RF-INI-ATALHO-003 C01 diz que não há E2E porque dev tem cinco destinos; isso deixa de valer no web.
- **Ordem:** este PR entra depois do que mostra o módulo em dev, com as nove jornadas rodadas contra o site publicado. Antes disso o portão fica bloqueado só por essa suíte.
- **Reenvio dos membros em `dev`:** terminou às 09:59 UTC, e as 790 mensagens dos lembretes saíram da DLQ até 10:08 UTC. Quem rodou foi a thread da MMB, pelo coordenador; os números são os que ele passou, sem conferência direta da AWS por esta thread. Números e plano de `prod` no runbook 3.5 de `07-devops/operacao`.
- **Rodada contra o site publicado (2027-01-01, 12:09 a 12:21 UTC):** `dev.my-family-pal.com` em 323acec64e, que já mostra o módulo (PR 1160). As nove jornadas deste PR passaram (08: 4, 00: 2, 07: 3), em série e com contas de teste. Os itens acima que diziam "falta" ficam resolvidos.
- **Jornada 09/01:** travou uma vez e passou na segunda, sem mudança. A causa é da jornada: quem entra por convite já está a caminho do Início, e a apresentação abre uns 250 ms depois da checagem, por cima do link que a jornada ia tocar; o toque não tinha limite. Agora tem, e a jornada aceita as duas ordens.
- **r11, confirmada:** o Guilherme respondeu "Aprovados" (12:09 UTC, chat do projeto) ao resumo das rodadas, que da r11 trazia só a parada do cronômetro ao sair da conta. A `PQ-2692` deixa de estar "a revisar". Na `DEC-1266`, os outros quatro itens (as capacidades `agendas-externas` e `habitos-e-cronometro`, o RF-TAR-HABITO-004 e os casos de teste dele) não estavam no resumo; ele os confirmou depois, às 14:53 UTC ("Ok para os 4"). A `DEC-1267` também não estava no resumo; ele a confirmou às 14:56 UTC, só para `dev`.
