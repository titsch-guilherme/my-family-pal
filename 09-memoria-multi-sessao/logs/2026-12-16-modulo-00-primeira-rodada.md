---
status: ativo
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
