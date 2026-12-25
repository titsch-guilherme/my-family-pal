---
status: ativo
resumo: Alimento composto no Android (RF-ALI-ALIMENTO-018), com o formulário de alimento no visual do protótipo
---
# 2026-12-24: Alimento composto no Android

- Pedido: levar ao Android os itens da alimentação que já têm serviço e web, um PR por item ([prompt](../../98-prompt/2026-12-24-006-itens-da-alimentacao-no-android.md)). Este PR é o primeiro. Thread na nuvem; emulador e jornadas no MacBook Air.
- **Formulário de alimento:** terceira opção em "Como informar os valores", "Pelos ingredientes": busca, quantidade, nome da porção, soma dos valores e as refeições do cardápio. No telefone as opções quebram em duas linhas (DEC-1675).
- **Escolha de alimento** (`FoodPicker`): busca e quantidade num estado só, para os alimentos do dia a dia usarem a mesma tela.
- **Visual:** os quatro estados do formulário (`alimentos-criar*`) saíram de cerca de 70% para 95% ou mais. As outras telas de Alimentos no Android seguem com o visual antigo.
- **Textos:** só destino novo, `android:foods` (DIV-1720).
- **C05** é do serviço (o app mostra os valores que ele devolve). **C04** espera o RF-ALI-MACRO-013 (DEC-1671).
- **Falta:** a jornada E2E depois do deploy em dev (DEC-673); alimentos do dia a dia e receitas do app no Android, depois do web de cada um.
