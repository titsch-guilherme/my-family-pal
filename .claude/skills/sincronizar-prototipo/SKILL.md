---
name: sincronizar-prototipo
description: Alinha os protótipos aprovados do My Family Pal com os requisitos antes de implementar - acha telas anteriores a uma mudança de RF, cenários que a tela não mostra, elementos sem RF ou decisão, textos fora do catálogo e divergências entre protótipos irmãos (lista-detalhe contra tela avulsa, avatar, privacidade); atualiza cada protótipo uma vez para as três plataformas, marca para reaprovação e prepara a rodada só com o que mudou. Use quando uma plataforma travar no G0 por protótipo desatualizado, quando um RF aprovado mudar, ou antes de começar a implementação de um módulo.
---

# Sincronizar protótipo com requisito

Regra do responsável: quando o requisito aprovado é mais novo que o protótipo aprovado, **o protótipo muda** (DEC-003 no [registro de decisões](../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md)). Origem: atritos A1, A2 e A5 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md). Web e Android travaram no mesmo protótipo em paralelo, e a correção saiu de uma thread só.

## Entrada

Um módulo (`01-identidade-e-familia`) ou uma lista de telas. Sem argumento, pergunte.

## Passos

1. **Dono único.** Uma thread por protótipo durante a rodada. Avise as threads de plataforma que estão no módulo, pelo coordenador, que só esta mexe nos protótipos e que elas trazem a mudança com `/merge-seguro`.
2. **Levantar o que diverge**, tela por tela (`05-design/telas/3-aprovado/<modulo>/<Tela>/README.md`, linha "Requisitos"). Comece pelo `auditoria_dev.py pre-voo <modulo>`, que já lista RF que cita tela que não cita o RF, textos dos cenários fora do catálogo ou de todos os protótipos do módulo, e telas sem item no roteiro de captura. Depois confira o que a ferramenta não vê:
   - **RF mais novo que a tela:** compare a data e o hash da aprovação da tela com os dos RFs citados (`estado.json` do módulo em `10-revisoes-de-requisitos`, `revisao_requisitos.py coletar <modulo>`).
   - **Cenário sem tela:** cada cenário Gherkin dos RFs citados aparece num estado (`?state=`) da tela? Exemplo: "Personalizar navegação" (`RF-APP-NAV-010`) não estava no PerfilAdulto.
   - **Elemento sem origem:** cada bloco visível do protótipo vem de um RF ou de uma `DEC`? Sem origem (como o avatar "G" do rail, APP-P-06), registre pergunta ou leve ao responsável. Não implemente.
   - **Texto fora do catálogo:** o protótipo usa um texto que não tem chave? Acrescente a chave no catálogo na mesma rodada, ou troque pelo texto existente.
   - **Protótipos irmãos:** o mesmo conteúdo em duas telas (FamiliaAdaptativa contra PerfilAdulto, MembroPendente e Dependente; Convite do celular contra o do web) mostra os mesmos campos, textos, regras de privacidade e tom de avatar? Qual vale em cada tamanho está decidido (DEC-002)?
   - **Dados de exemplo:** nomes, datas ("hoje" = 8 de dezembro) e ids iguais em todos os protótipos do módulo.
3. **Atualizar** cada protótipo **uma vez para as três plataformas**, na casa dele (`.dc.html` e README: estados, tamanhos, requisitos). Mantenha em `3-aprovado` enquanto houver threads comparando com o caminho, e diga isso no resumo; caso contrário, `design_status.py` volta para `2-em-revisao`.
4. **Rodada de reaprovação** só com o que mudou: `/revisar-requisito <modulo>`, entregue com `/preparar-revisao` (caminho absoluto e servidor no Mac).
5. **Avisar** as threads de plataforma, com a branch e o SHA, e pedir que tragam com `/merge-seguro` depois do merge na branch de integração (ferramenta primeiro). Não circule por cherry-pick.
6. Decisões do responsável na reaprovação viram `DEC-NNN` no mesmo turno.

## Não fazer

- Não mude requisito para caber no desenho sem decisão do responsável.
- Não acrescente ao protótipo o que nenhum RF ou DEC pede.
- Não propague aprovação sem `--confirmado-por` (a ferramenta recusa).
