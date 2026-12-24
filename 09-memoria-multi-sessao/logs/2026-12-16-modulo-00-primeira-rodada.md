---
status: ativo
resumo: "Módulo 00, primeira rodada de feedbacks (r13 e r14)"
---
# 2026-12-16: Módulo 00, feedbacks da primeira rodada

- Pedido: [prompt](../../98-prompt/2026-12-16-002-modulo-00-primeira-rodada.md). Nenhum código de app foi escrito.
- **Rodada r13** do 00 gerada e aguardando o responsável: capacidade nova `teclado-e-folhas` (`RF-APP-TELA-001` e `-002`, `RNF-USAB-013`, tela `TecladoEFolhas`), tabela de esqueleto por tela, componentes Sheet, ActionDock e Skeleton, ADR-0078, ADR-0079 e ADR-0080 propostos, perguntas `APP-P-11` a `APP-P-16`.
- **`pronto 00`**: de 20 bloqueios para os que dependem da aprovação da r13, mais a geração das specs, que vem depois dela. Nenhuma `DEC-57x` foi usada ainda: as respostas da r13 é que viram decisão.
- **Efeito nos outros módulos:** Sheet, ActionDock e Skeleton são usados por todos. Enquanto a r13 não for aprovada, esta branch não pode entrar na `main`, porque deixaria os RFs dos outros módulos como não prontos.
- **`FB-CAR-01`**: carga de alimentos confirmada em `dev` (14/12) e `prod` (15/12), 8.157 itens, sem conflito; registrado na validação do `RF-ALI-ALIMENTO-017`. A leitura da tabela de produção é negada pelo KMS para o papel de leitura; a prova veio do log da função de carga.
- **`FB-DAD-02`**: a implementação da ADR-0078 depende da medição do atraso (`PQ-343`).
- **Não confirmado:** a causa exata de a folha do Android não fechar ao arrastar. O primeiro passo da implementação é reproduzir com um teste de gesto.
- Ferramentas: `auditoria_dev.py` não cobra roteiro de RF sem evidência visual; `revisao_requisitos.py` abre a página de comparação das propostas dentro da pergunta e do ADR.
- **Próximo passo:** registrar o `decisoes.json` da r13, propagar com o ok do responsável, gerar e carimbar as specs, e começar pelo web.

## 2026-12-17: respostas da r13 e rodada r14

- O responsável respondeu na thread (00:53 UTC). A r13 está registrada, **sem propagar**: 19 itens aprovados, 3 perguntas respondidas de outro jeito e 2 sem decisão (as imagens do logo não carregaram).
- Aplicado: tema escuro na opção B (`DEC-571`), tema do sistema por padrão com a configuração na tela do módulo 01 (`DEC-572`, `BL-IDF-TEMA-01`), protótipo da navegação sem selo no `padrao` (`DEC-573`). Teclado e folhas na `DEC-570`.
- Causa das imagens: `empacotar_standalone.py` só embutia caminhos com `./` ou `../`. Corrigido para imagens na mesma pasta da página.
- **r14** com 4 itens: APP-P-15, ADR-0079, ADR-0080 e a tela NavegacaoPrincipal.
- A auditoria do protótipo do 00 passou sem bloqueio.
- Pendente na propagação: tirar as marcas `sugestão APP-P-11` e `APP-P-12` das regras, mudar o status da capacidade `teclado-e-folhas` e gerar as specs.

- **Aprovação (2026-12-17, 01:02 UTC):** r14 aprovada, com o logo na opção A (`DEC-574`), e as duas rodadas propagadas. Specs geradas, 18 de 18 RFs prontos e `pronto 00` passando. O que está acima como pendente na propagação foi feito.

## 2026-12-17: web do teclado, das folhas e do esqueleto

- **Feito em `@mfp/ui`:** `keyboard.ts` publica a área visível (`visualViewport`) e a moldura do app, o ActionDock e as folhas ficam acima do teclado; a ação funciona no primeiro toque; `sheet-drag.ts` fecha a folha ao arrastar; o Sheet pergunta antes de descartar o que foi digitado; o descanso do treino vira uma linha; formatos prontos do Skeleton (Detalhe, Resumo e lista, Cartões, Conversa).
- **Provas:** testes de `ui-web`, shell, goals e workouts, mais `tooling/check-keyboard.mjs` (navegador de verdade, 9 de 9). A nota de aderência das telas antigas do 00 não mudou.
- **Arrastar usa eventos de toque**, não de ponteiro: o Safari não tem `touch-action: pan-up`, e o navegador cancela o ponteiro quando começa a rolar.
- **Para os outros módulos:** formulário dentro de folha põe o botão em `actions`, ou marca a linha de botões com `data-sheet-actions`; campo de busca usa `type="search"` (não conta como digitado); folha que salva a cada mudança passa `unsaved={false}`.
- **Esperam o responsável:** os 3 textos da pergunta de descarte (`sheet.*` no catálogo), o tratamento das capturas web da tela `TecladoEFolhas` e o caminho do PR com o portão.
- **Não provado ainda:** aparelho real com Safari e Chrome; os E2E web (TELA-001 C02 e TELA-002 C01) rodam depois do deploy em `dev`.

## 2026-12-17: iOS, teclado e folhas (PR 266, rascunho)

- **Feito:** `Sheet.swift` (`mfpSheet`, `MfpSheetControl`, `MfpContainedSheet`) e `Keyboard.swift` em `MFPDesignSystem`. Todas as folhas desenhadas pelo app usam a do sistema; o botão principal das folhas com formulário fica fora da rolagem.
- **Escolhas para o responsável rever:** a folha abre na altura do conteúdo; o descanso some quando sobram menos de 338 pt acima do teclado, dividido pela escala da fonte, como no Android; a pergunta de apagar um registro de medida abre por cima da folha dele; sem barra "Próximo" no teclado numérico (`PQ-370`).
- **Não conferido:** nada disso rodou no simulador nem num iPhone. O modo automático recusou instalar o app no iPhone 18 Pro Max, usado também pelo E2E; falta o ok do responsável.
- **Lacuna do módulo 03:** na execução do treino do iOS, carga e repetições ainda não são campos editáveis, então o RF-APP-TELA-001 C03 não tem como ser provado.
- **Em testes de captura**, a folha é desenhada por cima da tela pelo `mfpDialogHost`, como antes.

## 2026-12-17: logo sem o F no web (ADR-0080, opção A)

- Branch `claude/modulo-00-logo`, empilhada na do PR 256. Arquivos de `05-design/marca/logotipo/` trocados (os do F em `05-design/marca/_arquivo/`), `BrandSymbol` do `@mfp/ui` sem o quadrado atrás, e favicon no web-app, na landing e no backoffice, que não tinham.
- O símbolo não vai mais sobre o quadrado `bg-brand`: o bloco sálvia sumiria. Nos protótipos, a moldura muda só em `_compartilhado/proto.css`.
- **Falta:** Android (ícone adaptativo e `MfpBrand.kt`), iOS (AppIcon e `Brand.swift`), `apple-touch-icon` e ícones do manifest, conferir o logo no e-mail da lista de espera, e a regra `RN-LND-INICIO-006` (DIV-156).

## 2026-12-17: tema escuro (ADR-0079, opção B)

- Branch `claude/modulo-00-tema-escuro`, empilhada na do PR 256. Só valores: `tokens.json`, `tokens.css`, `MfpColorTokens.kt` e `Tokens.swift`. Nenhuma tela mudou.
- **Passos novos nas rampas:** neutro 325, 375, 525, 625, 650, 725, 775 e 850; abeto 750; cereja 850.
- `shell/tests/color-tokens.test.ts` falha se uma das cópias sair de `tokens.json` ou se um par do escuro perder o contraste mínimo. A `ci-web-app` passou a rodar também quando só os tokens mudam.
- **Falta:** refazer as capturas escuras dos módulos 01, 02, 03 e 07 (Android e iOS, e web no 01). Os números de contraste nos README dos componentes aprovados continuam os antigos: editar o README derruba a aprovação do componente, então a troca vai junto de uma rodada.
