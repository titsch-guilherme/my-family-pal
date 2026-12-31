---
id: RN-APP-TELA
status: aprovado
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-APP-TELA-001 | **Campo visível:** quando o teclado abre, ou quando o foco muda de campo com ele aberto, a tela rola o necessário para o campo em edição inteiro, com o rótulo e a mensagem de ajuda ou de erro, ficar acima do teclado e do rodapé. Fechar o teclado não muda o que foi digitado. | `FB-EXE-05`; `DEC-528` | RF-APP-TELA-001 |
| RN-APP-TELA-002 | **Ação principal acima do teclado:** o rodapé com a ação principal (ActionDock) sobe junto com o teclado e fica encostado nele, com a barra de navegação escondida (`RN-APP-NAV-006`). Tocar na ação funciona no primeiro toque, sem precisar fechar o teclado antes. **Exceção, quando não cabem juntos:** se a barra do topo, o campo em edição (com o rótulo e a ajuda) e a ação não cabem acima do teclado, mesmo sem o painel da `RN-APP-TELA-003`, o campo fica visível e a ação vai para o fim do conteúdo, onde se alcança rolando. Acontece com o celular deitado, mesmo com letra normal, ou com letra muito grande. Rolar pode fechar o teclado (iPhone) ou não (web); nos dois casos o que foi digitado fica. Quando o teclado fecha, ou quando os três voltam a caber, a ação volta ao rodapé (decidido em 2026-12-28, `DEC-2542`). | `FB-PLT-02`; `DEC-2542` | RF-APP-TELA-001 |
| RN-APP-TELA-003 | **Painéis do rodapé encolhem:** um painel que fica sobre a ação principal, como o descanso do treino, vira uma linha enquanto o teclado está aberto, e volta ao tamanho normal quando ele fecha. A contagem não para. Se ainda faltar espaço, o painel some antes do campo e da ação (sugestão `APP-P-11`) (decidido em 2026-12-17, APP-P-11). | `FB-EXE-05`; sugestão APP-P-11 (decidido em 2026-12-17, APP-P-11) | RF-APP-TELA-001 |
| RN-APP-TELA-004 | **Arrastar fecha a folha:** a folha inferior acompanha o dedo a partir da alça, do cabeçalho e do conteúdo quando ele está no topo. Solta depois do ponto de fechar do sistema, ou com um gesto rápido para baixo, ela fecha; antes disso, volta. No meio de um conteúdo rolado, arrastar rola o conteúdo. | `FB-PLT-01`; `DEC-528` | RF-APP-TELA-002 |
| RN-APP-TELA-005 | **Comportamento do sistema:** o arrastar é o do componente do sistema (folha do Material 3 no Android, folha do SwiftUI no iOS), sem alça, limite ou animação próprios que mudem o gesto. No web em tela de toque, o componente Sheet segue a mesma regra. Folha lateral e diálogo não são arrastados. | `DEC-528` | RF-APP-TELA-002 |
| RN-APP-TELA-006 | **Quando a folha não fecha:** enquanto uma ação confirmada está sendo enviada, arrastar, tocar fora e voltar não fecham a folha. Com algo mudado e não salvo, fechar pede confirmação antes de descartar (decidido em 2026-12-17, APP-P-12). Vale para o que foi digitado e também para uma escolha trocada (opção, caixa de seleção, data) (decidido em 2026-12-17, PQ-368). Se a pessoa voltar ao valor de antes, nada mudou e a folha fecha direto. Folha em que tocar na opção já faz a ação não tem o que descartar. | Componente Sheet; APP-P-12; `DEC-631` | RF-APP-TELA-002 |
| RN-APP-TELA-007 | **Folha com teclado:** a folha inteira sobe com o teclado, o campo e a ação dela continuam visíveis, e o que não couber rola por dentro. | `FB-PLT-02` | RF-APP-TELA-002 |
| RN-APP-TELA-008 | **"Próximo" no teclado numérico do iPhone:** o teclado numérico do iPhone não tem tecla de avançar. Com outro campo depois do que está em edição, uma barra encostada nele mostra "Próximo", que leva ao campo seguinte; no último campo a barra não aparece. Só no iPhone e só no teclado numérico: no teclado de letras, no Android e no web, a tecla do próprio teclado avança (decidido em 2026-12-17, PQ-370). | `DEC-632` | RF-APP-TELA-001 |
