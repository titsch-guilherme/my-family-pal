---
id: FLUXO-IDF-02
status: aprovado
modulo: identidade-e-familia
telas: [identidade-e-familia/Familia, identidade-e-familia/Convite, identidade-e-familia/Compartilhar, identidade-e-familia/MembroPendente, identidade-e-familia/Dependente, identidade-e-familia/FamiliaAdaptativa]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-25
aprovado_em: 2026-12-08
---

# Fluxo 02. Adicionar membro e compartilhar convite

| | |
|---|---|
| Módulo | Identidade e família |
| Telas | [Familia](../../../../telas/3-aprovado/identidade-e-familia/Familia/README.md), [Convite](../../../../telas/3-aprovado/identidade-e-familia/Convite/README.md), [Compartilhar](../../../../telas/3-aprovado/identidade-e-familia/Compartilhar/README.md), [MembroPendente](../../../../telas/3-aprovado/identidade-e-familia/MembroPendente/README.md), [Dependente](../../../../telas/3-aprovado/identidade-e-familia/Dependente/README.md), [FamiliaAdaptativa](../../../../telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/README.md) |
| Requisitos | RF-IDF-CONVITE-001 a 008, RF-IDF-MEMBRO-001 a 004, RF-IDF-FAMILIA-002 |


```
[Família]──"Adicionar membro"──▶[Adicionar membro: Nome + ☐ É dependente]
                               │
          ┌────────────────────┴─────────────────────┐
          │ adulto (☐)                               │ dependente (☑)
          ▼                                          ▼
 "Compartilhar convite"                      "Adicionar à família"
          │                                          │
          ▼                                          ▼
 [Folha de compartilhamento NATIVA]           [Perfil do dependente]──"Compartilhar convite de vínculo"──▶[Folha nativa]
          │ (enviou ou fechou)                       (conta Google opcional)
          ▼
 [Família] com o membro "Pendente" + Snackbar "Convite pronto para Pedro"
```

| # | Tela | O que mostra | Componentes | Requisito |
|---|---|---|---|---|
| 2.1 | **Família** | TopBar grande "Família"; ação primária **"Adicionar membro"** no ActionDock do rodapé (administradores, PQ-024; para membros sem papel de administrador, **"Adicionar dependente"**, que abre o formulário só de dependente, revisto em 2026-12-13, DIV-015; regra 11 do design system, revisão r01); texto de apoio; lista de membros com avatar, nome, papel/origem e selo de estado: **Ativo** (`success`), **Pendente** (`warning` — atenção: aguardando aceite), **Dependente** (`info`). A pessoa logada aparece como "Guilherme (você)". | TopBar `--large`, ActionDock + Button `--primary --lg`, ListItem (MemberRow) + Avatar + Badge, TabBar | `RF-IDF-FAMILIA-002`, `RF-IDF-CONVITE-003` |
| 2.2 | **Adicionar membro** | Campo **Nome** ("Como a família vai ver"); **Checkbox em cartão** "É dependente" com descrição "Você gerencia o perfil com total autonomia"; ao marcar, aparece um **aviso (Banner `--warning`)** sobre dados de dependentes e a responsabilidade de quem adiciona, com link para a Política de privacidade (PQ-051; texto a confirmar); Banner explicativo que muda com o checkbox; botão primário no ActionDock que muda de rótulo. | TopBar (voltar), Field, Checkbox `--card`, Banner `--info`, ActionDock + Button `--primary --lg`, Button `--text` | `RF-IDF-CONVITE-001`, `RF-IDF-MEMBRO-001` |
| 2.2a | — adulto (☐) | Banner: "Convite pelo compartilhamento do celular — Você escolhe no menu do próprio celular como enviar o link (WhatsApp, SMS, e-mail ou outro app)." Botão: **"Compartilhar convite"** com ícone de compartilhar do sistema. | | `RF-IDF-CONVITE-002` |
| 2.2b | — dependente (☑) | Banner: "Perfil gerenciado por você — Não precisa de conta Google nem de convite…". Botão: **"Adicionar à família"**; link de texto "Já tem conta Google? Vincular depois". | | `RF-IDF-MEMBRO-001`, `004` |
| 2.3 | **Folha nativa** | Android Sharesheet / `ShareLink` (iOS) / Web Share ou "Copiar link" (web). Conteúdo: texto curto + link `https://{domínio do ambiente}/invite/{token}`. **Não é desenhada pelo app**; no iPad abre como *popover* ancorado no botão. No web sem compartilhamento: "Copiar link" com feedback ("✓ Link copiado" por 2 s, Snackbar "Link copiado. Cole na conversa com {nome}.", anúncio para leitores de tela; falha seleciona o link e pede para copiar manualmente). | Dialog, Field, Button, Snackbar | `RF-IDF-CONVITE-002`, `015` |
| 2.4 | **Volta à Família** | Membro aparece como **Pendente**; [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md) confirma. Tocar no pendente abre ações: compartilhar de novo, cancelar convite; expirado mostra "Gerar novo convite". | ListItem, Badge `--warning`, Snackbar, Sheet | `RF-IDF-CONVITE-003`, `006`, `007`, `008` |
| 2.5 | **Perfil do dependente** (todo adulto ativo é responsável e muda os dados do dependente sem pedir aprovação; outro dependente não vê a ação; PQ-025 revista em 2026-12-13, DIV-015) | Cabeçalho com Avatar, nome, "Menor de idade · gerenciado por você" (texto descritivo; para dependentes com conta, só "Menor de idade"; `RN-IDF-MEMBRO-002`), selo "Dependente"; cartão "Você controla tudo" com atalhos (metas, objetivos, treinos); cartão "Conta Google (opcional)" com **"Compartilhar convite de vínculo"**. | TopBar, Card, ListItem (navegação), Badge `--info`, Button `--primary` | `RF-IDF-MEMBRO-002` a `004`, `RF-IDF-CONVITE-014` |

Validação do nome (Field): obrigatório. Conforme `RF-IDF-CONVITE-001`, o botão principal fica **desabilitado** enquanto o nome está vazio ou só tem espaços; a ajuda do campo ("Como a família vai ver") explica o que falta e, se o nome passar do limite, o erro aparece em linha abaixo do campo, nunca só como borda vermelha.

Em `expanded`+: Família vira **lista-detalhe** (lista de membros à esquerda, perfil/adicionar à direita); "Adicionar membro" abre no painel de detalhe, com o botão primário no ActionDock do painel.

## Telas grandes

| Tela | `compact` | `expanded`+ |
|---|---|---|
| Introdução / Aceitar convite | Coluna única | Duas colunas (ilustração · texto + ação), centradas, máx. 1040 |
| Família | Lista; detalhe empilhado | Lista-detalhe: membros (360) + perfil |
| Adicionar membro | Tela cheia, ActionDock no rodapé | Painel de detalhe (formulário máx. 560), ActionDock no rodapé do painel |
| Folha de compartilhamento | Folha inferior do sistema | Popover do sistema (iPad) / folha do sistema (Android) |

## Critério para aprovar

- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados de erro batem com os requisitos citados.
