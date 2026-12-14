---
id: HU-IA-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/receita-por-foto-ou-texto]
afeta: [api-agente, app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-13
---

# historias-de-usuario — receita-por-foto-ou-texto

### RF-IA-RECEITA-001 — Criar uma receita a partir de foto ou de texto

**Como** membro adulto, **quero** mandar ao assistente a receita que já tenho escrita, **para** não digitar ingrediente por ingrediente.

- Origem: `BL-ALI-RECEITA-01`; (decidido em 2026-12-13, IA-P-16); foto por botão (decidido em 2026-12-13, IA-P-08); prazo da proposta (decidido em 2026-12-13, IA-P-19). Regras: `RN-IA-RECEITA-001` a `-007`. Fluxo: `FL-IA-RECEITA-01`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C01, C03, C04, C05, C06, C07, C08, C11, C12.

```gherkin
Cenário: Texto colado
  Quando "Guilherme" cola o texto de uma receita e pede "cria essa receita"
  Então a conversa mostra um cartão "Proposta de receita" com o nome, as porções, o tempo de preparo, as refeições e os ingredientes com as quantidades
  E oferece "Salvar receita", "Ajustar" e "Descartar"

Cenário: Escolher a foto
  Quando o usuário pede "quero criar uma receita por foto"
  Então a resposta tem o botão "Escolher foto"
  Quando o usuário toca no botão
  Então o aparelho abre a câmera ou a galeria, conforme a escolha dele

Cenário: Foto de uma receita escrita
  Dado que o usuário enviou a foto de uma página de receita
  Então a conversa mostra a miniatura da foto e, em seguida, o cartão "Proposta de receita"

Cenário: Ingrediente ligado ao catálogo
  Então cada ingrediente da proposta é um alimento do catálogo (da família ou base), com medida e quantidade
  E os macros por porção são calculados pelo serviço a partir desses alimentos

Cenário: Ingrediente não encontrado
  Dado que um ingrediente do texto não existe nos catálogos
  Então o cartão marca o ingrediente como "Não encontrado"
  E "Salvar receita" fica desativado até o ingrediente ser trocado ou removido

Cenário: Quantidade ilegível ou ausente
  Dado que o texto traz um ingrediente sem quantidade, como "sal a gosto"
  Então o ingrediente aparece marcado com "Sem quantidade" e não entra nos macros
  E a pessoa pode informar a quantidade ou remover o ingrediente

Cenário: Salvar
  Quando o usuário toca em "Salvar receita"
  Então a receita é criada com as mesmas regras da tela de receitas
  E o cartão passa a mostrar "Receita salva" e o botão "Abrir"

Cenário: Foto que não é receita
  Dado que a foto enviada não tem uma receita legível
  Então o assistente diz que não conseguiu ler uma receita e não monta proposta

Cenário: Foto não é guardada
  Dado que a proposta foi montada a partir de uma foto
  Então a foto é apagada do servidor depois de lida
  E a conversa guarda só a miniatura, no aparelho, e o texto da proposta

Cenário: Arquivo não aceito
  Quando o usuário tenta enviar um arquivo que não é imagem, ou uma imagem maior que 10 MB
  Então o envio é recusado com a mensagem "Envie uma foto de até 10 MB."

Cenário: Link de site
  Quando o usuário envia o endereço de um site e pede a receita
  Então o assistente explica que não abre sites e pede o texto ou uma foto

Cenário: Dependente com conta
  Dado que o usuário do chat é dependente com conta vinculada
  Quando pede para criar uma receita
  Então o assistente explica que só adultos criam receitas
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Texto colado | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C02 Escolher a foto | — | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Foto de uma receita escrita | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C04 Ingrediente ligado ao catálogo | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C05 Ingrediente não encontrado | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C06 Quantidade ilegível ou ausente | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C07 Salvar | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C08 Foto que não é receita | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C09 Foto não é guardada | agente, ali | and, ios, web | and, ios, web | and, ios, web | — |
| C10 Arquivo não aceito | agente, ali | and, ios, web | — | and, ios, web | — |
| C11 Link de site | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C12 Dependente com conta | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

