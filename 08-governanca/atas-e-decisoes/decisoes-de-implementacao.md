---
id: GOV-DECISOES-DE-IMPLEMENTACAO
status: proposto
deriva_de: [AGENTS.md, 08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md]
afeta: [.claude/skills, 05-design, 06-qualidade/auditorias-de-desenvolvimento, 11-especificacoes, codigo/apps]
atualizado: 2026-12-11
---

# Decisões de implementação

Registro único das decisões que o responsável toma **durante a implementação** sobre como fazer (qual protótipo vale, como medir, o que é nativo, onde trabalhar). Ele existe para que cada thread não precise receber a mesma decisão por repasse (atrito A13 da [análise de 2026-12-11](2026-12-11-analise-vai-e-volta-modulos-01-e-06.md), item BKL-017 do backlog).

## Regras

- **Quem escreve:** a thread que recebe a decisão do responsável, **no mesmo turno** (`AGENTS.md`, seção 7, regra 16). Uma linha por decisão, com o próximo número livre. Números nunca são reutilizados.
- **Só decisão do responsável.** Proposta de agente não entra aqui; entra como `proposto` na casa do artefato ou como pergunta em `../backlog/perguntas-em-aberto.md`.
- **Quem lê:** toda skill que implementa, revisa ou audita (`/implementar-rf`, `/sincronizar-prototipo`, `/auditar-desenvolvimento`, `/revisar-requisito`) lê este registro antes de começar.
- **Desce para a casa do artefato.** Se a decisão muda requisito, design, regra do roteiro de captura ou arquitetura, a mudança é feita lá também, pelo fluxo normal (`AGENTS.md`, seção 4). A coluna "Onde vale" aponta para lá. Este registro não substitui ADR, ata nem rodada de revisão.
- **Substituir, não editar.** Uma decisão que muda ganha linha nova, e a antiga recebe `substituída por DEC-NNN` na coluna "Situação".

## Registro

| ID | Data | Decisão | Onde vale | Origem | Situação |
|---|---|---|---|---|---|
| DEC-001 | 2026-12-11 | No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`) | iOS; `05-design/design-system` (ficha do TabBar, item pendente em EP-07) | Thread "Concluir módulo 01 no iOS" | vigente |
| DEC-002 | 2026-12-11 | Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium` | Web, Android, iOS; roteiro de captura do módulo 01 | Thread "Concluir módulo 01 na web" (card de 03:46) | vigente |
| DEC-003 | 2026-12-11 | Quando um requisito aprovado é mais novo que o protótipo aprovado, **o protótipo muda** (uma vez, para as três plataformas) e volta para reaprovação; o requisito não é ajustado ao desenho | Todos os módulos; skill `/sincronizar-prototipo` | Decidida antes na landing e reafirmada no módulo 01 (thread do Android, 04:44; r04, PR 28) | vigente |
| DEC-004 | 2026-12-11 | As capturas nativas do iOS são medidas como as do Android: a área do app sem as barras do sistema, sem corte. O limiar de 95% continua | `comparar-design.cjs` | Thread do iOS (card de 04:31, aceito às 16:14) | vigente |
| DEC-005 | 2026-12-11 | Um protótipo único por tela. Variação por plataforma só para o que é nativo de propósito (`design_por_plataforma`). Nas capturas do Maestro, as barras do aparelho são mascaradas com a geometria medida do aparelho de referência. Os dados de exemplo seguem os do protótipo | Roteiro de captura e `comparar-design.cjs` | Thread do iOS ("topo a proposta", 17:19) | vigente |
| DEC-006 | 2026-12-11 | (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do catálogo; (c) as margens de 36/32 pt das telas de entrada contam a partir da borda da tela, sem somar a área segura; (d) o PerfilAdulto ganha o estado "excluir conta sendo o único administrador" (`confirmarExcluirContaUltimoAdmin`); (e) no Maestro, aceitar convite é comparado com o estado `validoConectado` | Roteiro de captura do módulo 01; PerfilAdulto (reaprovação pendente) | Thread do iOS (card de 17:42, aceito às 17:45) | vigente; (c) substituída por DEC-014 |
| DEC-007 | 2026-12-11 | Renomear a família também no tablet: um lápis na TopBar do FamiliaAdaptativa abre o diálogo "Nome da família" (reaprovação pendente). iOS e Android seguem corrigindo até 95% | FamiliaAdaptativa; iOS e Android | Thread do iOS ("faça as 2 sugestões", 19:47) | vigente |
| DEC-008 | 2026-12-10 | Aderência mínima ao protótipo de **95%** no módulo 01, sem divergência localizada. O limiar só baixa com decisão do responsável | `06-qualidade/auditorias-de-desenvolvimento/<modulo>/config.json` | Auditoria de desenvolvimento (ADR-0044) | vigente |
| DEC-009 | 2026-12-11 | Trabalhar sempre no Mac do responsável e usar a nuvem o mínimo possível. O clone principal é `/Users/jessicatitschkoski/projects/my-family-pal`, com uma worktree por thread em `.claude/worktrees/<nome>`. Nunca se cria um clone novo. Arquivos para o responsável abrir são gerados no Mac e informados com o caminho completo | `AGENTS.md`, seção 7, regra 14 | Instruções do projeto; thread "Organizar clone principal e worktrees" | vigente |
| DEC-010 | 2026-12-11 | Enquanto o ADR-0045 estiver adiado, as evidências da auditoria (capturas, vídeos, diffs) ficam centralizadas no clone principal do Mac (`_local/`, fora do git) | `06-qualidade/auditorias-de-desenvolvimento` | ADI-012 (`09-memoria-multi-sessao/decisoes-adiadas.md`) | vigente |
| DEC-011 | 2026-12-11 | Autorização permanente para o que é reversível (push em `claude/*` e na branch do PR da própria thread, PR sem merge, worktree, servidor local, gerar rodadas e relatórios). Merge, `main`, force-push, propagação, `prod` e DNS continuam pedindo ok | `AGENTS.md`, seção 7, regra 15 | Thread "Reduzir vai e volta na implementação" ("pode seguir com as melhorias propostas", 21:21; BKL-015) | vigente |
| DEC-012 | 2026-12-11 | Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo | FamiliaAdaptativa (reaprovado na r06 do módulo 01) | Thread do iOS ("PerfilAdulto vale", 20:53) | vigente |
| DEC-013 | 2026-12-11 | O avatar de um membro tem a mesma cor em todas as telas, derivada do id (regra da web); a Ana do MembroPendente fica no tom 2, como na lista da Família | MembroPendente (reaprovado na r06); iOS, Android e web | Thread do iOS ("tanto faz, pode escolher o mais fácil", 20:53) | vigente |
| DEC-014 | 2026-12-11 | As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras | `MfpEntryScreen` (iOS) e equivalente no Android; `comparar-design.cjs` (modo `cortadas`) | Thread do iOS (card "Margem a partir da área segura", 21:09) | vigente |
| DEC-015 | 2026-12-11 | Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os e-mails de exemplo usam `example.test`, como no seed dos apps | PerfilAdulto e FamiliaAdaptativa (reaprovados na r06); roteiro de captura do módulo 01 | Thread do iOS (card "Aprovar as três mudanças", 21:09) | vigente |
| DEC-016 | 2026-12-11 | No diálogo de excluir conta que apaga a família, quem perde o acesso e o que é excluído aparecem só pelo nome, sem o papel ("Perdem o acesso: Marina."; "São excluídos: Lia, os convites…"), como já fazem o app e o catálogo | PerfilAdulto (`confirmarExcluirContaUnico`, `confirmarExcluirContaUltimoAdmin`; reaprovação pendente) | Thread do iOS ("2 de acordo", 22:59) | vigente |
| DEC-017 | 2026-12-11 | O merge do iOS pode ser enviado para a branch do PR 26 (Android), agora e nas próximas rodadas; o responsável revisa por lá o que aparecer do iOS | Branches `claude/project-thread-nem6y3` → `claude/project-thread-mt46xf` | Thread do iOS ("Colapse sua branch junto com a do Android", 22:16; "1 liberado", 22:59) | vigente |

## Sem decisão (não implementar até decidir)

| Item | O que falta | Onde |
|---|---|---|
| APP-P-06 | Avatar "G" no pé do NavigationRail, que aparece no FamiliaAdaptativa | `01-requisitos-funcionais/00-compartilhado` (pergunta local) |
