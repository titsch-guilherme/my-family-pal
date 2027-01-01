---
status: ativo
data: 2027-01-01
resumo: "Quatro jornadas E2E do web de Tarefas e calendário, com os 80 cenários do web cobertos na matriz; rodadas com o web-app local sobre a API de dev, porque o módulo segue escondido no site de dev"
pedido: 98-prompt/2027-01-01-jornadas-web-de-tarefas.md
---

# 2027-01-01: jornadas E2E do web de Tarefas e calendário

- Quatro jornadas em `codigo/e2e-web/journeys/08-tarefas-e-calendario`: quadro e rotinas; tarefas domésticas e caixa; estrelas e dependente com conta; calendário e agendas por link. O apoio comum está em `support/tasks.mjs`.
- Matriz `cobertura-e2e.json` do módulo: web 80 de 80 cenários. Os 160 do Android e do iPhone seguem `a-cobrir`, porque os apps ainda não têm o módulo.
- **Como rodaram:** as quatro passaram juntas, em série e com contas de teste, com o web-app construído do código da rodada r11 (PR 1152) e servido localmente, sobre a API, o Cognito e os serviços reais de dev. **Não rodaram contra o site publicado de dev**, que esconde o módulo (`DEC-1257`, `webApp.hiddenModules`).
- **Falta:** rodar as quatro contra `https://dev.my-family-pal.com/app/` depois do PR que mostra o módulo em dev. Até lá elas falham lá, logo ao procurar o destino Tarefas.
- **Achado, sem corrigir:** logo depois de salvar um modelo na caixa, tocar nele de imediato abre o formulário com os valores antigos, porque `TaskFormPage` guarda o primeiro modelo que recebe. Quem for muito rápido pode criar a tarefa com o ícone antigo.
- Um dia futuro não mostra as tarefas sem data: é o que diz a RN-TAR-QUADRO-005, e a jornada confere isso.
