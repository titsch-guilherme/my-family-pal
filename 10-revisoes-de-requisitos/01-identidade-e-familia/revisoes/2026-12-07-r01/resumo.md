---
id: REV-IDF-2026-12-07-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/01-identidade-e-familia/revisoes/2026-12-07-r01/decisoes.json]
afeta: [01-requisitos-funcionais/01-identidade-e-familia]
atualizado: 2026-12-08
---

# Rodada 2026-12-07-r01 — 01-identidade-e-familia

Revisor: **Guilherme Titschkoski** · exportado em 2026-12-08T20:12:58.706Z · registrado em 2026-12-08T20:18:17

Resultado: **92 aprovados**, **17 rejeitados (retrabalho)**, 0 sem decisão, de 109 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-IDF | 01-identidade-e-familia | Mudar o termo usado de "Menor" para "Dependente" para definir membros sem maioridade legal, para os items como sugestão de resposta sem decisão feita, aceitar todas as sugestões |
| Requisito | RF-IDF-AUTH-002 | Tela de introdução | Remover Frase que resume a proposta, e previa ilustrativa do app, focar apenas na funcionalidade de login e tela de introduçao  Remover o texto de orientação do requisito, isso é informaçao especifica do design deixar apenas o item de orientação para convite de forma generica |
| Requisito | RF-IDF-AUTH-009 | Login no web-app | deixar o dominio agnostico ao ambiente o requisito deve ser bem sucedido tanto no ambiente de prod quanto no ambiente de dev. |
| Requisito | RF-IDF-MEMBRO-001 | Adicionar menor gerenciado (com aviso ao marcar "menor de idade", proposto) | Vamos mudar o termo usado de "Menor" para "Dependente" ou "Dependent" em inglês |
| Requisito | RF-IDF-MEMBRO-005 | Uso do app pelo menor com conta vinculada | Mudar requisito para" "E pode alterar metas, objetivos ou treinos" tratar efeitos colaterais dessa decisão no RF como um todo |
| Requisito | RF-IDF-CONVITE-001 | Adicionar membro: nome e "É menor de idade" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | mesmo critério, renomeie para Dependente |
| Requisito | RF-IDF-CONVITE-003 | Membro pendente após compartilhar | No primeiro cenario tambem adicionar a info   E o convite pode ser compartilhado de novo (RF-IDF-CONVITE-006) |
| Requisito | RF-IDF-CONVITE-004 | Abertura do link (app instalado ou não) | requisito ser agnostico ao ambiente e tambme ser aderente ao ambiente de dev |
| Requisito | RF-IDF-CONVITE-015 | Compartilhar convite no web-app | Definir feedback visual que o link foi copiado |
| Pergunta em aberto | IDF-P-10 | A família tem um nome próprio? | — |
| Componente | Field | Field | Definir criterios de internacionalização no componente, ex: unidades de medida, formatação de data, numeros |
| Tela | identidade-e-familia/AceitarConvite | 11. Aceitar convite (app ou web-app) | Ajustar para que o estado validoConectado tenha o mesmo texto do valido  Definir variaçoes do layout para tablet foldable e web, ajuste tambem os skills que geram o material de revisao e auditoria para cobrir diferentes versões de tamanho de tela |
| Tela | identidade-e-familia/Compartilhar | 5. Marcador da folha nativa; "Copiar link" no web-app | Definir variaçoes do layout para tablet foldable e web, ajuste tambem os skills que geram o material de revisao e auditoria para cobrir diferentes versões de tamanho de tela |
| Tela | identidade-e-familia/Convite | 4. Adicionar membro (Nome + "É menor de idade") | Definir variaçoes do layout para tablet foldable e web, ajuste tambem os skills que geram o material de revisao e auditoria para cobrir diferentes versões de tamanho de tela |
| Tela | identidade-e-familia/ConviteWeb | 10. `my-family-pal.com/invite/{token}` aberto sem o app | Definir variaçoes do layout para tablet foldable e web, ajuste tambem os skills que geram o material de revisao e auditoria para cobrir diferentes versões de tamanho de tela |
| Tela | identidade-e-familia/CriarFamilia | 2. Criar sua família (quem entra sem convite) | Definir variaçoes do layout para tablet foldable e web, ajuste tambem os skills que geram o material de revisao e auditoria para cobrir diferentes versões de tamanho de tela |
| Tela | identidade-e-familia/Login | 1. Introdução e login Google | A tela esta muito carregada de textos  que não adicionam valor, usar o padrão de UI que está no topo do HTML 05-design/marca/capa.html  Atualizar para logotipo oficial  O hint "Recebeu um convite? Abra o link que a pessoa enviou e ele leva você direto para a família" está muito longo e ocupando muito espaço de tela, causa uma má impressão no seu primeiro uso do app |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Capacidade | CAP-IDF-AUTH | autenticacao-google | — |
| Requisito | RF-IDF-AUTH-001 | Splash padrão do sistema operacional | — |
| Requisito | RF-IDF-AUTH-003 | Entrar com conta Google | — |
| Requisito | RF-IDF-AUTH-004 | Criação da conta no primeiro acesso | — |
| Requisito | RF-IDF-AUTH-005 | Destino após o login | — |
| Requisito | RF-IDF-AUTH-006 | Sessão mantida entre aberturas | — |
| Requisito | RF-IDF-AUTH-007 | Login cancelado ou com falha | — |
| Requisito | RF-IDF-AUTH-008 | Sair da conta | — |
| Requisito | RF-IDF-AUTH-010 | Excluir conta (item "Excluir conta" no perfil) | — |
| Requisito | RF-IDF-AUTH-011 | Aceitar Termos de Uso e Política de Privacidade no primeiro acesso | — |
| Capacidade | CAP-IDF-MEMBRO | cadastro-de-membros | — |
| Requisito | RF-IDF-MEMBRO-002 | Perfil do menor | — |
| Requisito | RF-IDF-MEMBRO-003 | Autonomia total do responsável sobre os dados do menor | — |
| Requisito | RF-IDF-MEMBRO-004 | Conta Google opcional do menor | — |
| Requisito | RF-IDF-MEMBRO-006 | Desvincular conta Google do menor | — |
| Requisito | RF-IDF-MEMBRO-007 | Converter perfil de menor em adulto | — |
| Requisito | RF-IDF-MEMBRO-008 | Perfil de membro adulto | — |
| Requisito | RF-IDF-MEMBRO-009 | Editar nome de exibição | — |
| Requisito | RF-IDF-MEMBRO-010 | Ações conforme papel, em todos os canais | — |
| Capacidade | CAP-IDF-CONVITE | convites | — |
| Requisito | RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | — |
| Requisito | RF-IDF-CONVITE-005 | Validade e uso único do convite | — |
| Requisito | RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | — |
| Requisito | RF-IDF-CONVITE-007 | Cancelar convite pendente | — |
| Requisito | RF-IDF-CONVITE-008 | Gerar novo convite após expirar | — |
| Requisito | RF-IDF-CONVITE-009 | Tela de aceite: convite válido | — |
| Requisito | RF-IDF-CONVITE-010 | Aceitar convite | — |
| Requisito | RF-IDF-CONVITE-011 | Convite indisponível (expirado, usado, cancelado ou inexistente) | — |
| Requisito | RF-IDF-CONVITE-012 | Convidado já é membro desta família | — |
| Requisito | RF-IDF-CONVITE-013 | Convidado já é membro de outra família | — |
| Requisito | RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de menor | — |
| Capacidade | CAP-IDF-FAMILIA | gestao-de-familia | — |
| Requisito | RF-IDF-FAMILIA-001 | Criar a primeira família | — |
| Requisito | RF-IDF-FAMILIA-002 | Tela Família (gerenciar membros) | — |
| Requisito | RF-IDF-FAMILIA-003 | Nome da família | — |
| Requisito | RF-IDF-FAMILIA-004 | Promover membro a administrador | — |
| Requisito | RF-IDF-FAMILIA-005 | Deixar de ser administrador (rebaixar) | — |
| Requisito | RF-IDF-FAMILIA-006 | Remover membro adulto | — |
| Requisito | RF-IDF-FAMILIA-007 | Remover perfil de menor | — |
| Requisito | RF-IDF-FAMILIA-008 | Sair da família (item no perfil, ao lado de "Excluir conta", `RF-IDF-AUTH-010`) | — |
| Pergunta em aberto | IDF-P-01 | Qual a validade e quantos usos tem o link? O nome digitado por quem convida aparece para o convidado e pode ser alterado por ele? | — |
| Pergunta em aberto | IDF-P-02 | Link aberto sem o app instalado: deep link adiado (guardar o convite pela loja) ou página web de fallback? | — |
| Pergunta em aberto | IDF-P-03 | Sem a escolha "Membro/Administrador" no convite, como alguém vira administrador? Um administrador pode rebaixar ou remover outro? | — |
| Pergunta em aberto | IDF-P-04 | Menor que passa a ter conta Google: o responsável pode revogar o vínculo? O que acontece na maioridade? | — |
| Pergunta em aberto | IDF-P-05 | Convidado que já está em outra família entra nas duas ou precisa sair antes? | — |
| Pergunta em aberto | IDF-P-06 | Quem entra com Google sem ter sido convidado cria a própria família? (tela desenhada no protótipo como `CriarFamilia`) | — |
| Pergunta em aberto | IDF-P-07 | Quem é o responsável por um menor: só quem o adicionou, todos os administradores ou adultos escolhidos? (ex.: mãe com papel Membro) | — |
| Pergunta em aberto | IDF-P-08 | Um membro que não é administrador pode convidar adultos ou adicionar menores? | — |
| Pergunta em aberto | IDF-P-09 | O que um menor com conta vinculada pode fazer sozinho? Pode usar o assistente? Pode sair da família? | — |
| Pergunta em aberto | IDF-P-11 | O que acontece com os dados de quem sai ou é removido (metas, progresso, receitas criadas)? E com os dados de um menor removido? | — |
| Pergunta em aberto | IDF-P-12 | Um administrador vê os dados de saúde (peso, medidas, progresso) de outro adulto? | — |
| Pergunta em aberto | IDF-P-13 | Como funciona a exclusão da conta (direito do titular na LGPD)? | — |
| Pergunta em aberto | IDF-P-14 | Existe limite de membros por família? | — |
| Pergunta em aberto | IDF-P-15 | O convidado pode recusar o convite explicitamente? | — |
| Pergunta em aberto | IDF-P-16 | Contas Google de menores (ex.: supervisionadas pelo Family Link) podem entrar como adultos? Há idade mínima para aceitar convite de adulto? | — |
| Pergunta em aberto | IDF-P-17 | No web-app (sem folha de compartilhamento em muitos navegadores de computador), como o convite é compartilhado? | — |
| Pergunta em aberto | IDF-P-18 | A mensagem de convite indisponível pode citar quem convidou? (Citar o nome contradiz a regra de mensagem idêntica para todos os casos, já que o token inexistente não pode revelar nomes.) | — |
| ADR | ADR-0003 | Domínio `my-family-pal.com` e roteamento por path no CloudFront | — |
| ADR | ADR-0015 | Identidade com Amazon Cognito, Google federado e claims de família | — |
| ADR | ADR-0017 | O assistente age com as capacidades do usuário (repasse do token no MVP) | — |
| ADR | ADR-0018 | Contratos CQRS: commands e queries RPC sobre HTTP, eventos em CloudEvents, JSON Schema | — |
| ADR | ADR-0019 | Eventos com EventBridge + SQS e outbox via DynamoDB Streams e EventBridge Pipes | — |
| ADR | ADR-0020 | Persistência: DynamoDB on-demand, tabelas por serviço, estado atual + outbox, chave por família | — |
| ADR | ADR-0022 | Apps mobile nativos: Kotlin/Compose (minSdk 30) e Swift/SwiftUI (iOS 26), adaptativos | — |
| ADR | ADR-0023 | Convites por link universal, share nativo e deferred deep link sem terceiros | — |
| ADR | ADR-0026 | Componentes nativos de cada plataforma, tematizados pelos tokens | — |
| ADR | ADR-0032 | Frontends web: React 19.3.1 em Node 26.14.0, arquitetura hexagonal; `web-app` em microfrontends com webpack 5 + Module Federation 2 | — |
| Componente | Avatar | Avatar | — |
| Componente | Badge | Badge | — |
| Componente | Banner | Banner | — |
| Componente | Button | Button | — |
| Componente | Card | Card | — |
| Componente | Checkbox | Checkbox | — |
| Componente | EmptyState | EmptyState | — |
| Componente | Fab | Fab | — |
| Componente | IconButton | IconButton | — |
| Componente | ListItem | ListItem (e MemberRow) | — |
| Componente | NavigationRail | NavigationRail | — |
| Componente | ProgressBar | ProgressBar (MacroBar e Spinner) | — |
| Componente | Sheet | Sheet (e Dialog) | — |
| Componente | Snackbar | Snackbar (toast) | — |
| Componente | TabBar | TabBar | — |
| Componente | TopBar | TopBar (AppBar) | — |
| Tela | identidade-e-familia/Familia | 3. Família: lista de membros | mover o botão de adicionar da Top Bar para ser um botão fixo na area de bottom da tela( devices mobile são muito grandes ultimamente, e é dificil alcançar a o topo Incorporar isso nas regras de design system, como a principal opção para uma tela que tem uma ação primaria de botão. esse botão seja flutuante na parte de bottom da pagina sempre visivel ao usuario |
| Tela | identidade-e-familia/FamiliaAdaptativa | 9. Família adaptativa: TabBar → NavigationRail → lista-detalhe | — |
| Tela | identidade-e-familia/MembroPendente | 6. Detalhe do membro pendente | — |
| Tela | identidade-e-familia/Menor | 8. Perfil de menor gerenciado | — |
| Tela | identidade-e-familia/PerfilAdulto | 7. Perfil de adulto (de outro e o próprio) | — |
| Fluxo | identidade-e-familia/01-entrada | Fluxo 01. Entrada: splash, introdução, Google e início | — |
| Fluxo | identidade-e-familia/02-adicionar-membro-e-convidar | Fluxo 02. Adicionar membro e compartilhar convite | — |
| Fluxo | identidade-e-familia/03-aceitar-convite | Fluxo 03. Aceitar convite pelo link | — |
| Fluxo | identidade-e-familia/04-perfil-sair-e-excluir-conta | Fluxo 04. Perfil próprio: sair da família e excluir conta | — |

