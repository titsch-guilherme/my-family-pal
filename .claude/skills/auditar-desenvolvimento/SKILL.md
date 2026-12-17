---
name: auditar-desenvolvimento
description: Audita o desenvolvimento de um módulo do My Family Pal (ex. 01-identidade-e-familia) e gera um único HTML por módulo que mostra, por RF e por história de usuário, as evidências de que a implementação está completa - prontidão do requisito, specs de 11-especificacoes, registro de validação de 06-qualidade (critérios, execuções, base a revalidar), resultados dos testes executados (JUnit de Vitest, Gradle e swift test) a coleção de capturas e vídeos por tela e plataforma (web, Android, iOS) e a aderência de cada captura ao protótipo aprovado. Também roda o portão G0 (gate) antes de abrir um PR. Use quando pedirem para validar, auditar ou conferir o que foi implementado e testado, o status de entrega de um módulo, evidências de desenvolvimento, ou antes de abrir um PR que implementa RFs.
---

# Auditar desenvolvimento (implementação completa por RF)

Gera o relatório holístico de **o que foi implementado e provado** num módulo. Processo, critérios e estrutura: `06-qualidade/auditorias-de-desenvolvimento/README.md` (decisões: ADR-0043 e ADR-0044, que torna a auditoria o portão G0 antes do PR e a evidência única do PR). Leia o README antes da primeira vez.

## Entrada

O módulo: `01-identidade-e-familia`, `01`, `IDF`, etc. Sem argumento, pergunte qual. Se o módulo ainda não tem pasta em `06-qualidade/auditorias-de-desenvolvimento/`, crie `config.json` (suítes) e `roteiro-de-captura.json` (capturas) a partir das do módulo 01.

## Passos

1. **Testes e capturas automatizadas nesta máquina:**
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes <modulo> --executar
   ```
   No Linux rodam serviço, web e Android na JVM (com Roborazzi, se o SDK estiver presente). No Mac (Remote Control) rodam também iOS (`swift test` e snapshots) e os fluxos Maestro (`codigo/e2e-mobile`) em emulador e simulador; as capturas são importadas pelo nome. XML e capturas do Mac entram copiando para `_local/testes/` e com `importar-capturas`.
2. **Capturas web:** suba o web-app **a partir desta worktree** (`cd codigo && pnpm local:up --profile memory --only web-app`) e rode `node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-web.cjs <modulo>` (precisa do pacote `playwright` resolvível). Confira algumas imagens: a tela tem de ser a do roteiro, em pt-BR e sem o aviso de cookies por cima. O script confere que cada servidor local que vai abrir roda a partir desta worktree e recusa se não for (um servidor de outra worktree mostra código velho com o commit desta). Não contorne com `--servidor-externo` para servidor de outra worktree: pare o outro e suba o desta.
3. **Aderência ao design:** `node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs <modulo>`. Abra alguns pares abaixo do limiar e diga o que diverge (ex.: fonte do sistema no lugar de Fraunces, scrim mais escuro, teclado aberto na captura). Captura com teclado ou folha do sistema por cima é problema do roteiro ou do fluxo, não do app.
4. **Portão e relatório:**
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate [--base origin/main] [--capacidades 03/treinos] --publicar /tmp/auditoria-dev
   ```
   (`auditar <modulo> --publicar …` gera só o relatório, sem bloquear.) O portão de código roda uma vez por PR e cobra os RFs que o código toca, nos componentes que ele muda; PR que toca mais de um módulo publica um relatório por módulo, em subpastas. O portão de qualidade é `gate <modulo>/<capacidade> --fechamento`, que cobra a capacidade inteira; com só o módulo, todas (ADR-0081). Publique a pasta de `--publicar` (index.html, midia/, design/) e linke no PR, na seção "Evidências". Captura assistida (`capturar-dispositivo.sh`) só para o que ainda não tem teste.
5. **Entregue** o link e um resumo curto: `X de Y` RFs completos (e os adiados com `DEC`, que não contam como completos nem como parciais) e a evolução em relação à auditoria anterior (`historico.json`); cenários com teste passando em todas as plataformas; a aderência ao design (quantas acima do limiar e as piores telas); as verificações que mais faltam (tabela "O que falta, por verificação"); RFs **a revalidar** (base mudou depois da validação); testes que falharam; telas sem captura por plataforma.
5b. **Casos de teste na camada declarada:** a verificação "Cada caso de teste com teste na camada declarada" lê a tabela **Casos de teste** do RF e procura, por caso × componente, o teste na camada (unitário e mockado: linha do registro com `Nível` dessa camada e `passou`; screenshot: captura do roteiro que cita o cenário em `criterios`; E2E: a jornada da linha `coberto` em `cobertura-e2e.json`, rodada e passando contra dev, `DEC-663`). Antes da aprovação dos casos na revisão ela só informa; depois, conta no veredito e o `gate` bloqueia caso sem teste nos componentes afetados. Diga quantos casos faltam por camada.
6. **Próximo passo:** para cada lacuna, aponte a fonte e a skill: cenário sem linha no registro → `auditoria_dev.py ligar <modulo>` (e `--aplicar`); registro e critérios → `/validar-requisito`; spec → `11-especificacoes` (`auditoria_dev.py specs <modulo>`); requisito → `/auditar-requisito`; tela que não existe numa plataforma ou que depende de outro módulo → decisão do responsável (`DEC-NNN`) e `telas_por_plataforma` ou `adiamentos` na `config.json`.

Antes de uma plataforma começar a implementar o módulo, rode `auditoria_dev.py pre-voo <modulo>` (só leitura) e leve as decisões num lote só (skill `/implementar-rf`).

## Regras

- `auditar`, `gate` e `pre-voo` não alteram registros, specs, requisitos nem designs; os HTML são gerados (mude a fonte ou o script).
- Imagens e vídeos ficam em `~/projects/my-family-pal-screenshots/<worktree>/<modulo>/` (`DEC-602`; `auditoria_dev.py pasta-imagens <modulo>` imprime o caminho) e o XML em `<modulo>/_local/`, tudo fora do git (ADR-0036 §7). Versionados: roteiro, manifesto, relatório e histórico.
- Dados sempre sintéticos. Nunca faça login com conta real para capturar.
- Não suba status nem marque nada como validado com base na auditoria: ela só lê.
- Não baixe `aderencia_minima` sem decisão do responsável.
- `telas_por_plataforma` e `adiamentos` só valem com a `DEC` citada no registro de decisões; sem ela o gate bloqueia. Nunca escreva essas entradas por conta própria para fechar um RF.
- `ligar --aplicar` e `specs --aplicar` são os únicos comandos da ferramenta que escrevem fora da pasta da auditoria (no registro de validação e no status da spec), e só o que os testes executados provam.
