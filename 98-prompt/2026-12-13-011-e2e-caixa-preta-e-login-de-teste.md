# 2026-12-13 — E2E caixa preta e login de teste por e-mail e senha

Pedido do Guilherme no chat do projeto (texto bruto):

> Sim faça isso, os testes Automatizados nativos do android e iOS podem ter dados mocados
> Maestro e playwrite são tests E2E e devem usar tudo real, sem nenhum mock, sao testes completamente caixa preta, ajuste isso nas definições de qualidade e ajuste isso em toda a implementação do maestro, registre uma ADR para que isso fique reforçado, e atualize o Readme e o AGENTS.md
> hoje a auth do app é apenas pelo google, para isso ser viavel vamos implementar uma auth de email + password atrás de um toggle, e que fique habilitada apenas na build de dev usando o AppConfig e o Firebase para mobile
> Nao é necessário implementar verificação de email, nem mecanismo de esqueci minha senha nesse momento, apenas o login, para o create account, faça isso apenas por API tambem atrás do toggle e que o Maestro use isso como pre-flight na criaçao do usuário antes de logar na app
> os cenários de teste devem cobrir o fluxo sempre partindo de uma conta vazia.
> Adicone como regra no Playwrite e no Maestro para otimizarem os fluxos de testes para cobrirem o maximo de cenarios possiveis dentro de uma unica iteração
> Priorize essa thread acima de todas as outras, use o Fable para fazer o planejamento, escrever os requisitos e Revisão e implementação

Contexto passado pelo coordenador: thread "Tornar E2E caixa preta com login de teste". Avaliar o encaixe na ADR-0051 (o toggle vale no servidor, prod recusa), o impacto na auditoria de desenvolvimento (G0, ADR-0043/0044), o destino da comparação de design quando o E2E parte de conta vazia e a limpeza das contas de teste em dev. Faixa DEC-220 a DEC-239. Fase A (plano, ADR, requisitos, qualidade, rodada de revisão), fase B (implementação sem esperar a revisão, pelas opções recomendadas) e fase C (PR para a main, sem merge). Sem mudanças em prod.

Acréscimo do Guilherme às 20:06 UTC (texto bruto):

> para a thread do E2E, adicionar que quero uma cobertura mais alta possivel de todos os use-cases dentro dos requisitos de forma E2E sem mocks

Contexto passado pelo coordenador: propor uma matriz de cobertura E2E por RF e cenário (coberto, ou não coberto com o motivo) e como ela entra na auditoria de desenvolvimento; dois atores usam duas contas de teste criadas pela API no pré-voo.
