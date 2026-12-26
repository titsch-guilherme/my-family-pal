---
status: ativo
resumo: 49 dos 81 estados sem captura do módulo 01 entraram no roteiro com imagens do web; faltam os 32 do login por senha e os aparelhos
---
# 2026-12-26: Estados do módulo 01 sem captura (web)

- Pedido: o Guilherme recusou a DEC-1661. Os 81 estados passam a ter captura, primeiro no web.
- **Divisão:** 49 estados têm tela no web e entram neste PR. Os outros 32 são do login por e-mail e senha, cujas telas ainda não estão na `main`: entram com o PR delas. Os 2 do `InicioDependente` seguem fora (DEC-1662).
- **O que as imagens mostraram:** 24 das 66 saíram abaixo de 95%. Parte era defeito do app (DIV-2191 e DIV-2192), parte era protótipo fora do catálogo ou da tela irmã (DIV-2190), e o resto era passo do roteiro.
- **Defeito maior:** quem recusava os termos nunca via "Conta não criada", porque sair da conta levava ao login antes. O roteador troca de tela numa transição, então a saída agora espera a tela marcada chegar.
- **Dados locais:** personas novas (`removida`, `vinculada`, `vinculopendente`, `outrafamilia`, `unicoadulto`, `unicoadmin`), `?terms=old`, e as chaves `mfp.dev-fake.slow`, `mfp.dev-fake.failing` e `mfp.dev-session.slow` no sessionStorage. Nada disso vai para o build publicado.
- **Teste que não provava:** a sessão simulada guarda a saída, e os testes da conta depois do primeiro "sair" rodavam sem sessão. Agora cada teste limpa o armazenamento.
- **Android e iPhone:** os itens novos do roteiro valem só para o web por enquanto, para não travar os PRs dos aparelhos. O caminho até cada estado já está em `como_chegar`. Os dois apps também não têm a tela "Os termos mudaram" (DIV-2191).
- **Depois da revisão do PR 876:** com o Cognito real, sair da conta recarrega a página e perdia "Conta não criada". A recusa agora fica marcada na aba do navegador (`termsRefused`, sessionStorage), a entrada leva de volta à tela dos termos e a marca some ao mostrar ou ao entrar. As capturas do módulo e a validação de mais dez requisitos foram refeitas no commit `118ea2497`. No iPhone, que não tem CI, vale a rodada do Mac de 2026-12-25: o PR não muda o app.
