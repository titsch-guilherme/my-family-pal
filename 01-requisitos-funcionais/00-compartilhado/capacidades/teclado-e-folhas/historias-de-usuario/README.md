---
id: US-APP-TELA
status: aprovado
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# historias-de-usuario

### RF-APP-TELA-001 — Teclado aberto: campo e ação principal visíveis

**Como** membro, **quero** ver o campo que estou preenchendo e o botão principal com o teclado aberto, **para** não precisar fechar o teclado para conferir ou continuar.

- Origem: `FB-EXE-05`, `FB-PLT-01`, `FB-PLT-02` (primeira rodada de feedbacks, `DEC-528`). Vale para todos os módulos.
- Regras: `RN-APP-TELA-001`, `RN-APP-TELA-002`, `RN-APP-TELA-003`, `RN-APP-TELA-008`.
- Fluxo: `FL-APP-TELA-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Campo no fim do formulário
  Dado que o Guilherme está num formulário com mais campos do que cabem na tela
  Quando ele toca no último campo e o teclado abre
  Então o campo inteiro, com o rótulo e a ajuda, aparece acima do teclado

Cenário: Ação principal com o teclado aberto
  Dado que o Guilherme digitou o nome em "Adicionar membro" e o teclado está aberto
  Quando ele toca na ação principal do rodapé
  Então a ação acontece no primeiro toque, sem fechar o teclado antes

Cenário: Série do treino durante o descanso
  Dado que o descanso está contando e o Guilherme toca na carga da série
  Quando o teclado numérico abre
  Então o campo da série, o descanso em uma linha e "Registrar série" ficam visíveis
  E a contagem do descanso continua

Cenário: Passar para o próximo campo
  Dado que o teclado está aberto e o próximo campo está escondido atrás dele
  Quando o Guilherme avança para o próximo campo pelo teclado
  Então a tela rola e mostra o próximo campo inteiro

Cenário: Fonte grande e tela baixa
  Dado que o Guilherme usa a fonte do sistema em 200% num celular pequeno
  Quando ele edita um campo com o teclado aberto
  Então o campo inteiro aparece acima do teclado
  E a ação principal, se não couber junto, se alcança rolando (RN-APP-TELA-002)

Cenário: Avançar no teclado numérico do iPhone
  Dado que o Guilherme está no iPhone, com a carga da série em edição e o teclado numérico aberto
  Quando ele toca em "Próximo" na barra sobre o teclado
  Então o foco vai para as repetições, sem o teclado fechar
  E nas repetições, que são o último campo, a barra não aparece

Cenário: Celular deitado (decidido em 2026-12-28, DEC-2542)
  Dado que o Guilherme está em "Adicionar membro" com o celular deitado e a letra no tamanho normal
  E o campo "Nome" e a ação principal não cabem juntos acima do teclado
  Quando ele toca em "Nome" e o teclado abre
  Então o campo "Nome" inteiro aparece acima do teclado
  E, ao rolar até o fim, "Compartilhar convite" aparece e funciona no primeiro toque
  E o nome digitado continua no campo, com o teclado aberto ou fechado
  Quando o teclado fecha
  Então a ação principal volta ao rodapé
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Campo no fim do formulário | — | and, ios, web | — | — |
| C02 Ação principal com o teclado aberto | — | and, ios, web | and, ios | and, ios, web |
| C03 Série do treino durante o descanso | — | and, ios, web | and, ios | — |
| C04 Passar para o próximo campo | — | and, ios, web | — | — |
| C05 Fonte grande e tela baixa | — | and, ios, web | — | — |
| C06 Avançar no teclado numérico do iPhone | — | ios | ios | — |
| C07 Celular deitado (decidido em 2026-12-28, DEC-2542) | — | and, ios, web | — | — |

### RF-APP-TELA-002 — Folha que fecha ao arrastar e acompanha o teclado

**Como** membro, **quero** fechar uma folha arrastando para baixo e continuar vendo o que digito nela, **para** usar o app como os outros do meu celular.

- Origem: `FB-EXE-05`, `FB-PLT-01`, `FB-PLT-02` (primeira rodada de feedbacks, `DEC-528`). Vale para todos os módulos.
- Regras: `RN-APP-TELA-004`, `RN-APP-TELA-005`, `RN-APP-TELA-006`, `RN-APP-TELA-007`.
- Fluxo: `FL-APP-TELA-02`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Arrastar para fechar
  Dado que a folha com as opções do Pedro está aberta no celular
  Quando o Guilherme arrasta o conteúdo dela para baixo e solta
  Então a folha acompanha o dedo e fecha

Cenário: Desistir de arrastar
  Dado que o Guilherme arrastou a folha só um pouco
  Quando ele solta
  Então a folha volta ao lugar e nada muda

Cenário: Folha com conteúdo rolado
  Dado que uma folha tem uma lista longa, rolada até o meio
  Quando o Guilherme arrasta a lista para baixo
  Então a lista rola e a folha continua aberta

Cenário: Campo dentro da folha
  Dado que a folha "Renomear a família" está aberta
  Quando o Guilherme toca no campo e o teclado abre
  Então a folha sobe, e o campo e "Salvar" ficam acima do teclado

Cenário: Enviando
  Dado que o Guilherme tocou em "Salvar" e a resposta ainda não chegou
  Quando ele arrasta a folha ou toca fora dela
  Então a folha continua aberta até a resposta

Cenário: Alteração não salva
  Dado que o Guilherme mudou o nome da família e não salvou
  Quando ele arrasta a folha para fechar
  Então o app pergunta antes de descartar o que foi digitado

Cenário: Fechar sem arrastar
  Dado que uma folha está aberta e o Guilherme usa leitor de tela ou teclado
  Quando ele usa "Fechar", o voltar do sistema ou Esc
  Então a folha fecha e o foco volta para onde estava

Cenário: Só uma escolha mudou
  Dado que o Guilherme trocou uma opção marcada numa folha que tem "Salvar" e não digitou nada
  Quando ele fecha a folha
  Então o app pergunta antes de descartar a escolha
  E, se ele tiver voltado à opção de antes, a folha fecha sem perguntar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Arrastar para fechar | — | and, ios, web | and, ios | and, ios, web |
| C02 Desistir de arrastar | — | and, ios, web | — | — |
| C03 Folha com conteúdo rolado | — | and, ios, web | — | — |
| C04 Campo dentro da folha | — | and, ios, web | and, ios | — |
| C05 Enviando | — | and, ios, web | — | — |
| C06 Alteração não salva | — | and, ios, web | — | — |
| C07 Fechar sem arrastar | — | and, ios, web | — | — |
| C08 Só uma escolha mudou | — | and, ios, web | — | — |
