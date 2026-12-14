---
id: PROMPT-2026-12-13-011
status: registro
atualizado: 2026-12-13
---

# Prompt bruto: implementar o "Sobre o app" nos três apps

Brief do coordenador do projeto (sessão Claude), que abriu esta thread depois do merge do PR 72 (2026-12-13 19:32 UTC). Não é texto do responsável; o pedido original dele está em [2026-12-13-003-sobre-o-app.md](2026-12-13-003-sobre-o-app.md).

> Implementar o "Sobre o app" da tela Família nos três apps (web, Android, iOS) do My Family Pal, a partir dos requisitos RF-IDF-SOBRE-001..006 (rodada r15 aprovada, PR 72 mergeado na main em 76289be5).
>
> Lugar de trabalho: clone principal, skill `iniciar-trabalho`, worktree `.claude/worktrees/sobre-o-app` a partir de origin/main, na branch `claude/sobre-o-app`. Siga o AGENTS.md à risca, incluindo registrar este prompt em 98-prompt (regra 11). Pergunte antes de criar qualquer pasta nova fora da worktree. Use a skill `implementar-rf` como roteiro principal. Faixa de decisões: DEC-210 a DEC-219.
>
> Ordem do trabalho:
> 1. ADR das ferramentas de licença (IDF-P-21/DEC-150): AboutLibraries no Android, LicensePlist no iOS e plugin de licenças do webpack (ou o equivalente do bundler real do web-app; confira) no web. Próximo número de ADR livre na main. Status "proposto" para o Guilherme aprovar; siga com a implementação assumindo a proposta.
> 2. `pronto` do módulo 01 para os RF-IDF-SOBRE-* e o roteiro de captura da tela SobreApp com os estados: inicio, faq, faqAberta, licencas, licencaDetalhe, semConexao. Specs em 11-especificacoes marcadas em implementação.
> 3. Web primeiro (DEC-055), depois Android (Compose), depois iOS (SwiftUI). Textos só do grupo `about` do catálogo de textos; FAQ empacotado no app, sem backend; Termos e Política abrem a landing do mesmo ambiente e idioma (RF-LND-LEGAL), sem conexão segue RF-APP-DADOS-004; atribuições do Open Food Facts (ODbL + DbCL) e do USDA FoodData Central (CC0) conforme RF-IDF-SOBRE-005; Accordion do design system mapeado para Compose no Android e para DisclosureGroup no iOS; variantes mock/dev/prod (ADR-0051).
> 4. Testes que citam os RFs, capturas do roteiro, comparação com o protótipo aprovado iterando até 95% via componentes compartilhados, registro de validação (`validar-requisito`).
> 5. Portão G0 da auditoria de desenvolvimento precisa passar antes do PR.
> 6. Abrir PR para a main com as duas linhas de atribuição no topo do corpo; atribuir titsch-guilherme e pedir a revisão dele. Não fazer merge (feito pela thread "Revisar código dos PRs abertos").
>
> Coordenação: outras threads dividem o emulator-5554; conferir se está ocupado antes de usar e não matar processos de outras threads. Servidores web locais em porta livre própria.
>
> Se o Guilherme estiver ausente, siga as decisões que parecerem corretas e documente (DEC na faixa 210–219). Reporte ao final: número do PR, % das capturas por plataforma, resultado do G0 e o caminho completo no Mac de qualquer relatório gerado. Se travar em algo que só o Guilherme resolve, pare e reporte.
