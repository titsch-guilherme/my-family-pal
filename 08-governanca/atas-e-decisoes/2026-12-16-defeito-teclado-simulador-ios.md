---
id: ATA-2026-12-16-DEFEITO-TECLADO-SIMULADOR-IOS
status: registro
deriva_de: [codigo/e2e-mobile/README.md, DEC-618]
afeta: [codigo/e2e-mobile, 08-governanca/backlog/README.md]
atualizado: 2026-12-17
---

# Relatório de defeito: o teclado do simulador iOS some enquanto o Maestro digita

- **Data:** 2026-12-16. Horários em UTC.
- **Onde aparece:** jornadas E2E do iOS (Maestro) contra dev. Não vi sinal de defeito do app ou dos serviços.
- **Situação:** reproduzido, causa raiz não provada, contornado em parte.

## 1. Resumo

Enquanto o Maestro digita, o teclado de software some da tela. Ele volta instantes depois, e o conteúdo muda de lugar. Se a jornada toca num botão nesse intervalo, o toque vai para a posição antiga e erra.

Começou a falhar depois da troca do Xcode 27.2 pelo 27.3, em 15/12. Essa é a suspeita principal, não uma causa provada.

## 2. Ambiente

| Item | Versão |
|---|---|
| Mac | Apple M5, 16 GB |
| macOS | 27.0 (26A428) |
| Xcode | 27.3 (27C47), instalado pela App Store em 2026-12-15 13:08:31 |
| Xcode anterior | 27.2, instalado pela App Store em 2026-12-06 19:51:43 |
| Runtimes instalados | iOS 27.2 (24B8117) e iOS 27.2 (24B91016s) |
| Aparelho | iPhone 18 Pro Max, iOS 27.2, UDID `06B3C5C0-A415-4D71-A870-5671E622A809` |
| Maestro | 2.13.0 (a 2.14.0 já saiu; as notas que vi não citam este problema) |
| Java | OpenJDK 27.0.1.1 |
| App | `com.myfamilypal.app.dev` |
| Preferência do teclado físico | `ConnectHardwareKeyboard = false` para esse UDID, em `com.apple.iphonesimulator` |

No Xcode 27.3 deste Mac, quem mostra o simulador é o `DeviceHub.app`.

## 3. Como reproduzir

1. Ligar o simulador e instalar o app de dev.
2. Conferir que `ConnectHardwareKeyboard` está `false` (`codigo/e2e-mobile/scripts/teclado-ios.sh <udid>`) e reiniciar o simulador.
3. Na raiz do repositório, rodar:

```sh
maestro --platform ios --device <udid> test codigo/e2e-mobile/scripts/sonda-teclado.yaml -e APP_ID=com.myfamilypal.app.dev --test-output-dir /tmp/sonda-teclado
```

A sonda abre o app, toca em "E-mail", digita "sonda" e confere na hora se o teclado está na tela.

- **Esperado:** teclado na tela, saída 0.
- **Obtido:** campo preenchido, sem teclado, saída 1. É intermitente: pode ser preciso repetir.

Não usa conta nem chave de teste.

## 4. Medidas

Teclado na tela logo depois de digitar, sempre pela captura tirada naquele instante:

| Quando | Condição | Na tela | Sumiu |
|---|---|---|---|
| 16/12, 20:01 a 20:48 | antes do ajuste no DeviceHub, em dois simuladores | 2 | 8 |
| 16/12, 22:15 a 22:19 | depois do ajuste, sonda antiga | 4 | 6 |
| 16/12, 22:47 a 22:50 | depois do ajuste, sonda nova | 0 | 10 |

Sumiu em 8 de 10 antes do ajuste e em 16 de 20 depois. O ajuste não mudou a frequência.

**Ressalva da sonda antiga.** Informei "10 de 10 sondas passaram" às 22:28, e estava errado. A sonda antiga esperava o teclado aparecer e passava quando ele voltava. As capturas das mesmas 10 sondas mostram que ele tinha sumido em 6.

**A sonda nova foi conferida nos dois sentidos.** Sem teclado, acusou 10 de 10; com o teclado na tela, reconheceu 3 de 3.

## 5. Linha do tempo

| Quando | O que aconteceu |
|---|---|
| 06/12 | Xcode 27.2 instalado |
| 14/12, até cerca de 21:00 | Com o teclado físico ligado (padrão), as jornadas 02 e 03 falham ao tocar em "Salvar" |
| 14/12, 21:08 | Gravação da jornada 02 mostra a mecânica: sem teclado ao digitar; no toque, ele volta e o diálogo sobe |
| 14/12, 21:19 a 22:04 | Com `ConnectHardwareKeyboard = false`, o módulo 01 passa 3 vezes seguidas (12 de 12 jornadas) |
| 15/12, 13:08 | Xcode 27.3 instalado |
| 16/12, 20:11 | As jornadas voltam a falhar no mesmo ponto, com a mesma preferência aplicada |
| 16/12, 22:13 | O Guilherme desliga o teclado simulado no DeviceHub |
| 16/12, 22:19 a 22:32 | Com o toque em "Salvar": módulo 01 em 2 de 4, módulo 00 em 0 de 1 |
| 16/12, 22:32 a 22:47 | Com a tecla de retorno: módulo 01 em 4 de 4 |
| 16/12, 22:51 a 23:06 | Tocando no rótulo "Nome" e depois em "Salvar": módulo 01 em 4 de 4 |
| 16/12, 23:06 a 23:10 | Módulo 00 com a senha preenchida de novo: falhou, "E-mail ou senha incorretos" |
| 16/12, 23:10 a 23:15 | Módulo 00 com os dois campos preenchidos de novo: 1 de 1 |

## 6. O que está provado e o que é suposição

**Provado**
- O teclado some logo depois da digitação, com a preferência aplicada (seção 4).
- Ele volta sozinho, sem novo toque: a sonda antiga só esperava, e nas 10 vezes ele apareceu.
- O toque em "Salvar" usa a posição do diálogo sem teclado. Na jornada 03, o Maestro mirou o botão em `[303,542][392,590]`; com o teclado aberto, ele está em `[303,386][392,434]`.
- No módulo 00, a senha foi digitada no campo de e-mail, nas duas falhas (22:32 e 23:09): o campo ficou com o endereço seguido de outro texto. O foco não passou para a senha, e por isso o login não funcionou.
- Reiniciar o simulador e trocar de simulador não resolvem.
- O ajuste no DeviceHub não resolveu.

**Suposição**
- *O Xcode 27.3 é a causa.* As datas batem, mas não testei com o 27.2 depois de 15/12. Também não sei se o runtime do simulador mudou no mesmo dia.
- *O DeviceHub ignora a preferência `ConnectHardwareKeyboard`.* Explicaria o efeito, mas não achei registro que prove.
- *O toque em "Seguinte" no Safari erra porque o teclado sumiu.* Na falha das 23:09, o Maestro tocou em "Seguinte" no pé da tela, o que combina com a barra na posição sem teclado. Não há gravação desse instante, então **não foi provado**.
- *O Maestro participa do problema.* Não testei digitar sem ele.

## 7. Contornos testados

| Contorno | Resultado |
|---|---|
| Esperar a animação depois de digitar | Não resolveu (14/12) |
| `AutomaticMinimizationEnabled = false` dentro do simulador | Não resolveu; o sistema voltou ao padrão sozinho (14/12) |
| `ConnectHardwareKeyboard = false` no Mac | Resolveu em 14/12 (12 de 12); sem efeito em 16/12 |
| Reiniciar o simulador | Não resolveu |
| Outro simulador, novo | Não resolveu: pareceu funcionar na primeira sonda, depois falhou |
| Desligar o teclado simulado no DeviceHub | Não resolveu |
| Salvar pela tecla de retorno | Funcionou: 4 de 4 jornadas, em uma rodada |
| Tocar no rótulo "Nome" antes de "Salvar" | **Funcionou:** 4 de 4 jornadas em uma rodada (22:51 a 23:06). Os 4 toques em "Salvar" acertaram o botão já na posição final |
| Conferir a senha no Safari e preencher de novo, no máximo uma vez | Só a senha: não resolveu (23:06). Os dois campos: funcionou, módulo 00 em 1 de 1 (23:10 a 23:15), com o contorno acionado |

## 8. Impacto na cobertura

- **Botão "Salvar" dos diálogos de nome no iOS:** com o toque no rótulo "Nome", volta a ser exercitado por E2E. É uma rodada só, e falta repetir. Continua sem teste nativo: nenhum teste do iOS toca nesse botão
- **Suíte `app-ios/maestro` do módulo 01 pela auditoria:** ainda sem resultado. Enquanto estiver assim, bloqueia o PR que tocar o app do iOS no módulo 01, salvo exceção do responsável.
- **Módulo 00 no iOS:** passou 1 de 1 com o contorno, em uma rodada. Falta repetir
- **Android e web:** não são afetados. O Android passou 4 de 4 no módulo 01 em 16/12.
- **Uso real:** no iPhone só há teclado de software. Não testei em aparelho físico.

## 9. Próximos passos possíveis

Nenhum foi executado.

1. Testar com o Xcode 27.2 instalado ao lado do 27.3. É o teste que confirma ou derruba a suspeita principal.
2. Testar com o Maestro 2.14.0.
3. Digitar por um teste nativo (XCUITest), sem o Maestro, para saber de quem é o problema.
4. Conforme o resultado, relatar à Apple ou ao projeto Maestro. As sondas servem de exemplo; é preciso trocar o app por um público.
5. Escrever o teste nativo do botão "Salvar" no iOS.
6. Rodar as jornadas num iPhone físico.

## 10. Evidências

No Mac do responsável, em `~/projects/my-family-pal-screenshots/defeito-teclado-simulador-ios-2026-12-16/`, fora do repositório (DEC-602):

| Arquivo | O que mostra |
|---|---|
| `1-sondas-logo-apos-digitar-2215-2219.png` | 10 sondas antigas: teclado em 4, sumiu em 6 |
| `2-sondas-novas-2247-2250.png` | 10 sondas novas: sumiu em todas |
| `3-jornada-02-antes-do-toque.png` | Nome digitado, diálogo no centro, sem teclado |
| `4-jornada-02-depois-do-toque.png` | Diálogo fechado e nome antigo: não salvou |
| `5-jornada-03-depois-do-toque.png` | Teclado de volta, diálogo mais acima e ainda aberto |
| `6-gravacao-1412-digitando-sem-teclado.png` | Quadro da gravação de 14/12: digitando, sem teclado |
| `7-gravacao-1412-teclado-volta-no-toque.png` | Quadro seguinte: o teclado volta no toque |
| `sonda-*.yaml` | As três sondas usadas. A nova também está em [`codigo/e2e-mobile/scripts/sonda-teclado.yaml`](../../codigo/e2e-mobile/scripts/sonda-teclado.yaml) |

Os logs e as capturas completas das rodadas não foram guardados no repositório, porque têm dados de contas de teste.

A tela da falha no Safari não está na pasta, porque mostra o e-mail de uma conta de teste.

## Complemento de 2026-12-17: cinco rodadas do módulo 01

Resultado: 2 de 4, 4 de 4, 3 de 4, 3 de 4, 4 de 4. Todas as falhas da jornada 03 foram no login pelo Safari.

- **1ª (03:30 UTC):** "OK" tocado às 03:30:22,2 com o teclado ainda subindo; ele não fechou. Às 03:30:30,9 o toque no botão de login caiu numa tecla (`KeyboardTouch touch down`, `Keyboard adds a string`).
- **3ª (03:59) e 4ª (04:12):** depois de "Seguinte" não há `WebPageProxy::focusNextFocusableElement`, que aparece na 2ª e na 5ª. A senha não entrou. Na segunda tentativa, com toque direto em "Senha", também não: na hierarquia final o e-mail está preenchido, a senha vazia, o botão desabilitado e o teclado fora da tela.

## Situação em 2026-12-17

O responsável mandou desativar a jornada `03-convites-com-aceite-pelo-web` do iOS ([DEC-613](decisoes-de-implementacao.md)). A pendência e a condição para religar estão no [backlog](../backlog/README.md), EP-26. Sem a jornada 03, os módulos 00 (1 de 1) e 01 (3 de 3) passaram numa rodada em 17/12, no commit `cc7aab6df`.

## Jornada 03 religada em 2026-12-17

Com o login pelo Safari que toca no campo "Senha" em vez da tecla "Seguinte", a jornada passou três rodadas seguidas no Xcode 27.3 (10 min 23 s, 12 min 17 s e 9 min 56 s). Na segunda, a senha não entrou na primeira vez e o contorno a preencheu de novo, uma única vez. O responsável mandou religá-la ([DEC-618](decisoes-de-implementacao.md)). O defeito do teclado não foi corrigido: segue no [backlog](../backlog/README.md), EP-26.
