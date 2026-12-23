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
4. **Consistência antes da leitura humana.** Depois de mexer em qualquer protótipo, e antes de preparar a rodada, rode na branch da mudança:

   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py consistencia <modulo>
   ```

   O comando compara cada tela, em cada estado e nos quatro tamanhos, com a base (o merge-base com `origin/main`; `--base <ref>` para outra). Vale sobretudo para **mudança parcial de layout** (o responsável pede uma parte): ele mostra o escopo inteiro (RFs e capacidades que citam a tela, telas do escopo que não mudaram) e o que ficou para trás.
   - **Bloqueia:** bloco, ordem ou texto que mudou num tamanho e não nos outros do mesmo estado; protótipo irmão do roteiro (`design_por_tamanho`) que ficou como era ou não mostra o que a tela mostra; texto citado num cenário que saiu de todos os protótipos; navegação ou ActionDock fora do que o tamanho pede. Corrija o protótipo (leve a mudança às outras células) e rode de novo.
   - **Para conferir:** o mesmo bloco que continua como era em outro estado ou em outra tela da capacidade. Decida item por item: é a mesma coisa (leve a mudança) ou é diferente de propósito.
   - **Diferença que é intenção do responsável** (só no celular, só nesse estado): não contorne. Leve no lote de decisões; com a `DEC-NNN`, registre em `consistencia.aceitos` na `config.json` da auditoria do módulo (`tela`, `checagem`, `contem`, `motivo`, `decisao`).
   - No resumo da rodada, inclua uma seção "O que a máquina achou": os achados para conferir e a tabela por tamanho (navegação, painéis, grade, dock) das telas que mudaram, de `consistencia-prototipo.json`. O responsável lê só o que sobrou.
5. **Rodada de reaprovação** só com o que mudou: `/revisar-requisito <modulo>`, entregue com `/preparar-revisao` (artefato; no Mac, também caminho absoluto e servidor).
6. **Avisar** as threads de plataforma, com a branch e o SHA, e pedir que tragam com `/merge-seguro` depois do merge na branch de integração (ferramenta primeiro). Não circule por cherry-pick.
7. Decisões do responsável na reaprovação viram `DEC-NNN` no mesmo turno.

## Fechar o pacote de implementação (antes do código de um módulo)

Esta skill é a dona do pacote (`AGENTS.md`, seção 7, regras 20 e 21). O módulo está pronto quando o comando passa, não quando a leitura parece completa:

```sh
node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditar-prototipo.cjs <modulo>      # testa o gabarito: estado × tamanho
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py consistencia <modulo>      # mudança parcial × escopo do RF e da capacidade
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pronto <modulo>
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pronto <modulo> --carimbar   # quando passar
```

1. **Auditoria e consistência do protótipo** sem bloqueio, as duas feitas sobre os protótipos atuais (consistência: passo 4 acima). Controle nativo do navegador vira componente do design system (ou entra em `nativos` com decisão); ícone sem tamanho, vazamento e classe inexistente se corrigem no protótipo.
2. **Catálogo de textos**: cada texto de `textos_fora` em `auditoria-prototipo.json` vira chave pt-BR e en-US, ou é dado de exemplo e passa a vir do arquivo de dados. Declare `catalogo_destinos` na config.
3. **Dados de exemplo do módulo** em `01-requisitos-funcionais/_artefatos/dados-de-exemplo/<modulo>.json`: `data_de_referencia` e uma resposta por consulta do contrato, no formato do contrato (`respostas.<Query>[].result`). Os protótipos e os adaptadores simulados das três plataformas leem os mesmos valores. Valor calculado cita a regra (`RN-…`) que o calcula.
4. **Matriz**: cada cenário de RF com tela ganha um item no roteiro com `criterios` (`C03`, ou `RF-…:C03`), ou uma entrada em `cenarios_sem_estado` com motivo; cada estado do protótipo ganha item ou entra em `estados_sem_captura`.
5. **O que é nativo**: tabela `nativos` na config, por componente e plataforma, com a forma de comparar (`mascara`, `so_evidencia` ou `igual`). Cada linha é uma decisão do responsável (`DEC-NNN`), levada no lote do pré-voo.
6. Carimbe. Depois do carimbo, toda mudança passa por `pacote <modulo> --registrar` com classe.

**Correção mecânica** (regra 21): quando uma plataforma acha uma divergência que um artefato aprovado já decide, corrija o protótipo, o catálogo ou os dados, cadastre a `DIV`, rode `revisao_requisitos.py recarimbar … --aplicar` e registre no pacote. Sem rodada. Liste no resumo ao responsável.

## Não fazer

- Não mude requisito para caber no desenho sem decisão do responsável.
- Não acrescente ao protótipo o que nenhum RF ou DEC pede.
- Não propague aprovação sem `--confirmado-por` (a ferramenta recusa).
