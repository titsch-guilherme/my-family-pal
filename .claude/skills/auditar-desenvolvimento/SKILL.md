---
name: auditar-desenvolvimento
description: Audita o desenvolvimento de um módulo do My Family Pal (ex. 01-identidade-e-familia) e gera um único HTML por módulo que mostra, por RF e por história de usuário, as evidências de que a implementação está completa - prontidão do requisito, specs de 11-especificacoes, registro de validação de 06-qualidade (critérios, execuções, base a revalidar), resultados dos testes executados (JUnit de Vitest, Gradle e swift test) e a coleção de capturas e vídeos por tela e plataforma (web, Android, iOS). Use quando pedirem para validar, auditar ou conferir o que foi implementado e testado, o status de entrega de um módulo, ou evidências de desenvolvimento.
---

# Auditar desenvolvimento (implementação completa por RF)

Gera o relatório holístico de **o que foi implementado e provado** num módulo. Processo, critérios e estrutura: `06-qualidade/auditorias-de-desenvolvimento/README.md` (decisão: ADR-0043). Leia o README antes da primeira vez.

## Entrada

O módulo: `01-identidade-e-familia`, `01`, `IDF`, etc. Sem argumento, pergunte qual. Se o módulo ainda não tem pasta em `06-qualidade/auditorias-de-desenvolvimento/`, crie `config.json` (suítes) e `roteiro-de-captura.json` (capturas) a partir das do módulo 01.

## Passos

1. **Testes nesta máquina:**
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes <modulo> --executar
   ```
   No Linux só rodam serviço e web; Android e iOS rodam no Mac (Remote Control). Os XML do Mac entram copiando para `<modulo>/_local/testes/`.
2. **Capturas web:** suba o web-app (`cd codigo && pnpm local:up --profile memory --only web-app`) e rode `node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-web.cjs <modulo>` (precisa do pacote `playwright` resolvível). Confira algumas imagens: a tela tem de ser a do roteiro, em pt-BR e sem o aviso de cookies por cima.
3. **Capturas Android e iOS:** no Mac, com o app de dev (adaptadores simulados) no emulador/simulador, navegue até cada item do roteiro e rode `capturar-dispositivo.sh <modulo> and|ios <id> [--video 12]`. Peça ao usuário o Mac (Remote Control) quando precisar; traga `_local/` e o `capturas.json` de volta.
4. **Relatório:**
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py capturas <modulo>
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py auditar <modulo> --publicar /tmp/auditoria-dev-<modulo>
   ```
   Publique a pasta de `--publicar` (index.html + midia/) e/ou anexe ao PR, na seção "Evidências".
5. **Entregue** o link e um resumo curto: `X de Y` RFs completos e a evolução em relação à auditoria anterior (`historico.json`); cenários com teste passando em todas as plataformas; as verificações que mais faltam (tabela "O que falta, por verificação"); RFs **a revalidar** (base mudou depois da validação); testes que falharam; telas sem captura por plataforma.
6. **Próximo passo:** para cada lacuna, aponte a fonte e a skill: registro e critérios → `/validar-requisito`; spec → `11-especificacoes`; requisito → `/auditar-requisito`.

## Regras

- A auditoria não altera registros, specs, requisitos nem designs; os HTML são gerados (mude a fonte ou o script).
- Imagens, vídeos e XML ficam em `<modulo>/_local/` (fora do git, ADR-0036 §7). Versionados: roteiro, manifesto, relatório e histórico.
- Dados sempre sintéticos. Nunca faça login com conta real para capturar.
- Não suba status nem marque nada como validado com base na auditoria: ela só lê.
