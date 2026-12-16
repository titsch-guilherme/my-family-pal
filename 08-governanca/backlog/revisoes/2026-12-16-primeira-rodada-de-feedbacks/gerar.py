"""Gera o index.html deste relatório: python3.14 gerar.py"""
import html, pathlib, re
from collections import Counter

# (id, título, etapa, situação, o que já está decidido ou apurado, o que criar ou mudar)
# etapas: 3A 3B 3C 00 01 02 07 BL | situação: A aberto, P parcial, E entregue, S já previsto na spec
I = [
("EXE-03","Editar série já registrada não grava o novo valor","3A","S","Causa no código (Android): cada registro e cada correção consulta o histórico no serviço antes de mudar a tela. Sem rede boa, o valor demora ou parece não gravar.","Gravar no aparelho primeiro e buscar o histórico depois. Cenário de teste novo na RN-SAU-EXECUCAO-003."),
("EXE-16","Superset não aparece na execução depois de mudado","3A","A","A sessão usa uma cópia do treino feita no início e não recebe a mudança. O defeito entra já; a regra de mudar o superset durante a sessão é a decisão 5.","Aplicar a mudança na cópia local. Depois, RN-SAU-EXECUCAO-006 e RN-SAU-TREINO-013."),
("DAD-03","Tela preta ao iniciar e ao concluir o treino","3A","A","Causa no código: a execução e o resumo não desenham nada enquanto carregam, e o início busca o histórico de cada exercício, um depois do outro.","Esqueleto na execução e no resumo (RN-APP-DADOS-007), histórico em segundo plano, estado de erro."),
("DAD-04","Valor gravado demora a aparecer","3A","A","Não é atraso do CQRS: a edição da série não passa pelo serviço. É a mesma causa do EXE-03.","Coberto pelo EXE-03. A ADR-0077 resolve os outros casos, de dados que passam pelo serviço."),
("PLT-04","Vibração do fim do descanso parou","3A","A","Causa no código (Android): com o app aberto só há som. A vibração existe apenas na notificação de segundo plano.","Vibrar também com o app na frente (RN-SAU-EXECUCAO-005, ADR-0039)."),
("PLT-05","Notificações continuam depois do treino","3A","A","Causa no código (Android): ao terminar, o app limpa a notificação do treino, mas não a de “descanso acabou”.","Limpar as duas ao salvar e ao descartar. Conferir a Live Activity no iOS."),
("PLT-06","App fechou ao voltar para a execução","3A","A","Sem causa confirmada. Depende do Crashlytics de dev, 15/12, das 10h às 11h50 no horário da costa leste dos EUA.","Corrigir a partir do registro do erro e cobrir com teste de retomada (RN-SAU-EXECUCAO-010)."),

("EXE-01","Tocar num exercício abre a execução; botão “Iniciar treino”","3B","A","Decidido: abre sem iniciar a sessão, e “Iniciar treino” leva ao primeiro exercício.","RF novo, estado “não iniciado” na tela ExecucaoTreino."),
("EXE-02","Pausar o relógio do treino e o do descanso","3B","A","Decidido: os dois, a qualquer momento.","Mudar RN-SAU-EXECUCAO-005. Estado de pausa no RestTimer, na notificação e na Live Activity."),
("EXE-04","Corrigir valores no resumo antes de salvar","3B","S","A regra já permite; a tela não oferece.","Edição na tela ResumoTreino e correção do texto sobreposto na série 1 do print 12."),
("EXE-06","Registrar a série ao fechar o teclado","3B","A","Decidido: aceito, com o campo preenchido.","Mudar RN-SAU-EXECUCAO-004 e o componente Field."),
("EXE-07","“Adicionar série” e o foco do campo","3B","A","Decidido: ganha o foco só se for a série atual.","Completar RN-SAU-EXECUCAO-004."),
("EXE-08","Excluir série ao lado de “Adicionar série”","3B","S","A regra existe, sem controle visível.","Botão na tela ExecucaoTreino, com “Desfazer”."),
("EXE-09","Sugerir a carga da série anterior","3B","A","Sem decisão: pergunta 4.","Mudar RN-SAU-EXECUCAO-003."),
("EXE-10","Carga arredondada","3B","A","Causa no código: o app mostra e envia a carga com uma casa decimal, e o contrato só aceita múltiplos de 0,1 kg. 23,75 vira 23,8 e 16,25 vira 16,2. É provável que tenham sido esses os valores digitados.","Duas casas no contrato e nos três apps (decisão 8). Vem antes de libras."),
("EXE-11","Indicar quando aumentar, manter ou baixar a carga","3B","A","Decidido: regra fixa do app, sobre as execuções anteriores.","RF e RN novos. A regra exata vai na rodada de revisão, com exemplos."),
("EXE-12","Pular exercício com um toque","3B","A","Decidido: o botão sai do menu e fica na tela.","Tela ExecucaoTreino."),
("EXE-13","Concluir embaixo, com a confirmação como último passo","3B","A","Pedido claro, sem conflito de regra.","RN-SAU-EXECUCAO-008, StepProgress e telas de execução e resumo."),
("EXE-14","Deslizar entre exercícios","3B","A","Pergunta 6.","RF-SAU-EXECUCAO-005, com alternativa por botão e movimento reduzido."),
("EXE-15","Sugerir mudar o descanso ao usar ±15 s","3B","A","Decidido: na hora, dentro do contador.","RN-SAU-EXECUCAO-005 e -006; componente RestTimer."),
("EXE-17","Estado “com registro, não concluído”","3B","A","Não muda regra.","Quinto estado do StepProgress."),
("EXE-18","Tirar o treino concluído da navegação","3B","A","“Voltar” não deve reabrir um treino já salvo.","RN-APP-NAV-011 e RF-SAU-EXECUCAO-008; teste de navegação."),
("EXE-19","Tocar no título abre o detalhe do exercício","3B","A","Os relógios continuam e a volta cai na mesma série.","RF-SAU-EXERCICIO-002 e tela ExecucaoTreino."),
("PLT-03","Som do fim do descanso no modo silencioso","3B","A","Hoje o app baixa a música mesmo quando o modo silencioso impede o som. Se deve tocar no silencioso é a pergunta 3.","RN-SAU-EXECUCAO-013 e ADR-0039; teste em aparelho real."),

("TRE-01","Reordenar exercícios arrastando","3C","S","A regra existe. Todos os testes foram no Android.","Validar e corrigir nas três plataformas (RF-SAU-TREINO-012)."),
("TRE-02","Registro rápido do treino","3C","S","Falta no detalhe do treino no Android.","Implementar RF-SAU-TREINO-007 e validar nas três."),
("TRE-03","Indicador de superset no detalhe","3C","S","Mesmo caso do EXE-16.","Validar depois da correção da etapa 3A."),
("TRE-04","Cartão “Continuar” flutuante","3C","A","Sem requisito hoje.","RF novo de sessão em andamento, RF-APP-NAV-005 e componente."),
("TRE-05","Tela de planos e catálogo da família","3C","A","Guardar plano inativo já existe; o catálogo da família é novo.","RF e tela novos, RN-SAU-TREINO-010, contrato do serviço."),
("TRE-06","Treino entra no plano por padrão","3C","A","Decidido: com a opção “treino livre” na criação.","Mudar RN-SAU-TREINO-010; sai a seção “Outros treinos”."),
("TRE-07","Dar nome antes de criar","3C","A","Tratar junto com o TRE-06.","Fluxo único de criação."),
("TRE-08","Texto que explica a opção no Criar plano","3C","A","Sem conflito.","Textos nos dois idiomas."),
("TRE-09","“Por estrutura” como padrão","3C","A","Decidido. O termo “rotation” sai do app e dos documentos.","RF-SAU-TREINO-010 e catálogo de textos."),
("TRE-10","Excluir treino de um plano","3C","A","Sem conflito.","RF-SAU-TREINO-006 e -010, com confirmação."),
("TRE-11","Arquivar e excluir plano","3C","A","Depende do TRE-05.","RN-SAU-TREINO-010."),
("TRE-12","“Plano” vira “Plano de treino”","3C","A","Sem conflito.","Catálogo de textos."),
("TRE-13","Padrões de séries, repetições e descanso","3C","A","Decidido: por membro.","RF novo, ADR-0070 e tela de preferências, combinada com o módulo 01."),
("TRE-14","Link de vídeo do YouTube","3C","A","Decidido: exercícios da base e da família; só a família vê e edita.","RF novo, RNF de privacidade e contrato."),
("EXR-01","Filtro recolhido com chips","3C","A","Sem conflito.","Variante removível do Chip."),
("EXR-02","Atalho para criar exercício da família","3C","A","Sem conflito.","Tela BibliotecaExercicios."),
("EXR-03","Rótulo “por lado”","3C","A","Decidido: todo unilateral, com ou sem halter. São 245 exercícios de hoje e 239 novos.","Campo perSide no catálogo e RN-SAU-EXERCICIO-002."),
("EXR-04","Conciliar o catálogo com o CSV","3C","A","527 exercícios novos, 323 com confiança média e 7 nomes que caem em exercícios inativos. Faltam os arquivos (veja “O que preciso de você”).","Rodada própria só com os casos duvidosos."),
("CAR-03","Catálogo de exercícios","3C","P","Os 842 exercícios já foram revisados e estão na main. A busca (PR 244) espera a aprovação da r22.","Fechar com o EXR-03 e o EXR-04."),

("EXE-05","Teclado cobre o campo da série","00","A","Decidido: tratar de forma global. Não achei tratamento de teclado na execução (Android).","RNF novo de teclado e rodapé; ActionDock e RestTimer."),
("PLT-01","Bottom sheet não fecha ao arrastar","00","A","Decidido: usar o componente do Google sem as mudanças que pioram o arrastar.","Componente Sheet no Android e teste de gesto."),
("PLT-02","Bottom sheet e botão principal seguem o teclado","00","A","Mesmo tratamento do EXE-05.","Componentes Sheet e ActionDock."),
("PLT-07","Tema escuro escuro demais","00","A","Decidido: revisar a paleta. O seletor de tema é opcional.","Tokens, contraste (RNF-USAB-002) e ADR-0027. Mexe nas capturas de todas as telas."),
("DAD-01","Esqueleto no carregamento","00","P","Decidido: auditar todas as telas. Só Família, Objetivos e Treinos têm nas três plataformas.","RN-APP-DADOS-007 com formato por tela; cada módulo aplica nas suas."),
("DAD-02","Atualizar a tela de origem ao voltar","00","E","Entregue. A evolução é a ADR-0077.","ADR-0077, começando pelo módulo de família (PQ-343)."),
("DAD-05","Copiar os dados da família de prod para dev","00","A","Cadastrado no backlog e com as cinco perguntas respondidas (PR 247).","ADR próprio quando for priorizado. Hoje as regras proíbem a cópia."),
("MAR-01","Logo sem o “F”","00","A","Usar só a arte da marca.","ADR de marca, ícones e landing."),
("MAR-02","Logo para tema claro e escuro","00","A","O iOS 18 aceita variantes clara, escura e tingida.","ADR-0027 e ícones por tema."),
("CAR-01","Carga aplicada no deploy","00","P","ADR-0074 na main e em uso.","Conferir prod e registrar a validação."),

("CFG-01","Libras e conversão","01","A","Modos simples e granular já descritos no backlog. Depende das duas casas decimais (EXE-10).","RF novo de preferência, RNF-I18N-008. Responder PQ-206."),
("CFG-02","Idioma escolhido pelo membro","01","A","Sem conflito.","RF novo e ADR-0070."),
("CFG-03","Zona de perigo no perfil","01","A","Pede nova aprovação da tela PerfilAdulto.","Tela e textos de confirmação."),

("ALI-01","Guia de primeiro uso do cardápio","02","A","Decidido: substitui só a parte de alimentação dos primeiros passos. Depende das receitas.","RF novo, telas Cardapio e MetaNutricional."),
("ALI-02","Deslizar no Cardápio e no Diário","02","A","Pergunta 7.","RF-ALI-DIARIO-002 e RF-ALI-CARDAPIO-008."),
("ALI-03","Diário como primeira aba","02","A","Conflita com a tela aprovada do Cardápio: pergunta 7.","RN-APP-NAV-008 e tela Cardapio."),
("ALI-04","Avisos dispensáveis e empilhados","02","A","O ID BL-ALI-CARDAPIO-01 foi usado em dois itens diferentes.","Renomear um dos itens; RF-ALI-CARDAPIO-009 e Banner."),
("ALI-06","Cardápio considera alimentos fora das refeições","02","A","Decidido: os que já existem e os novos.","RF novo e regra do gerador de cardápio."),
("ALI-07","Substituições na refeição","02","A","Sem requisito. A quantidade é a pergunta 7.","RF e RN novos; RN-ALI-CARDAPIO-009."),
("ALI-08","Registrar a refeição alimento por alimento","02","A","Conflita com a regra do registro em um toque: pergunta 7.","Mudar RN-ALI-DIARIO-001 e -007; folha nova."),
("CAR-02","Catálogo base de alimentos","02","P","A carga da USDA está na main. Faltam os produtos de marca com código de barras e o Open Food Facts.","Segunda parte da carga (ADR-0046)."),
("CAR-04","Catálogo base de receitas","02","A","Não começou. DEC-521: só ingredientes e quantidades. Depende da planilha.","Carga, tela Receitas e RF-ALI-RECEITA-001 a -003."),

("INI-01","Guia por módulo no Início","07","A","Reaproveita o guia do cardápio (ALI-01).","RF-INI-PASSOS-001 a -003."),
("INI-02","Novo layout do Início","07","A","Referência: a arte da landing e do login. Depende da paleta nova.","Tela Inicio e RF-INI-RESUMO-001 a -008."),

("ALI-05","Alimento pela foto do rótulo","BL","A","Decidido: espera o assistente existir.","Item no backlog do módulo 02."),
("MEN-01","Saúde mental como nova capacidade","BL","A","Precisa reabrir a decisão SAU-P-13, que deixou o Apple Saúde e o Health Connect fora desta fase.","Item no backlog do módulo 03 e resposta da PQ-088."),
]
ST={"A":"Aberto","P":"Parcial","E":"Entregue","S":"Já previsto na spec"}
G=[
("3A","Módulo 03, etapa A: defeitos da execução","Começa primeiro, se você aprovar a exceção da decisão 2."),
("00","Módulo 00: base compartilhada e design system","Teclado, folhas, paleta, carregamento, ADR-0077 e marca. Os outros módulos usam o resultado."),
("3B","Módulo 03, etapa B: execução de treino","Uma rodada de requisitos e telas só da execução."),
("3C","Módulo 03, etapa C: treinos, planos e exercícios","Depois da r22 e da etapa B, porque a rodada e a auditoria são por módulo."),
("02","Módulo 02: alimentação","Receitas e alimentos primeiro; o guia depende delas."),
("01","Módulo 01: configurações do membro","Unidades, idioma e zona de perigo."),
("07","Módulo 07: Início","Por último: usa a paleta nova e o guia do cardápio."),
("BL","Só backlog","Registrar agora, sem thread."),
]
n=Counter(i[2] for i in I); s=Counter(i[3] for i in I)
assert len(I)==69 and len({i[0] for i in I})==69, len(I)
assert (s["A"],s["P"],s["E"],s["S"])==(58,4,1,6), s

# (id, pergunta, contexto, opções; a primeira é a recomendada)
Q=[
("Threads por módulo","Abro as threads nesta ordem?","São cinco, uma por módulo. Abrir tudo de uma vez deixaria cinco rodadas na sua fila e vários builds disputando o Mac.",["03 e 00 agora; 02 e 01 depois da primeira rodada aprovada do 03 e do 00; 07 por último","As cinco agora","Só a 03 agora"]),
("Exceção para os defeitos","Os 7 defeitos da etapa 3A, mais o treino que não fecha, podem ser corrigidos antes de a auditoria do módulo 03 ficar ok?","A auditoria de requisitos do 03 tem 9 bloqueios que não são desses defeitos. A exceção vale só para esta etapa, e só onde a regra já existe. Cada PR leva teste e a validação dos RFs tocados.",["Sim, só para a etapa 3A","Não, esperar a auditoria do módulo"]),
("Som no silencioso (PLT-03)","O fim do descanso deve tocar com o celular no silencioso?","A regra de hoje manda calar.",["Tocar junto com a música, no volume de mídia, sempre vibrar, e ter uma opção para desligar o som","Respeitar o silencioso: só vibrar, sem baixar a música"]),
("Carga da série anterior (EXE-09)","Sem alvo e sem histórico, sugerir a carga da série anterior?","",["Sim, como último recurso antes de deixar em branco","Não, deixar em branco"]),
("Superset na execução (EXE-16)","O que acontece ao mudar o superset durante o treino?","",["Vale na hora e, ao salvar, o app pergunta se atualiza o treino","Muda o treino para sempre na hora","Não permitir na execução, só mostrar"]),
("Deslizar na execução (EXE-14)","Deslizar para o lado troca de exercício?","Sua frase no feedback ficou cortada.",["Sim, entre exercícios","Não fazer"]),
("Alimentação (ALI-02, 03, 07 e 08)","Aprova este conjunto?","Deslizar muda o dia no Diário e a semana no Cardápio. O Diário vira a primeira aba. A substituição sugere a quantidade que mantém as calorias, e a pessoa pode ajustar. Registrar a refeição abre a folha com os alimentos e um botão “Registrar tudo”.",["Sim, o conjunto todo","Sim, mas a substituição mantém a quantidade cadastrada","Quero discutir na rodada do módulo 02"]),
("Precisão da carga (EXE-10)","Guardar a carga com duas casas decimais?","Muda o contrato do serviço e os três apps. Também é necessário para libras.",["Sim","Não, manter uma casa"]),
("Offline (ADR-0042 e ADR-0077)","Mantemos “ver offline, agir online”?","A lentidão e a tela preta têm causa na tela, e offline first completo não as corrigiria sozinho. A ADR-0077 cobre o dado antigo depois de salvar.",["Manter o ADR-0042 e escrever a ADR-0077","Abrir um ADR novo de offline first"]),
]
e=html.escape
def itens(g):
    r=""
    for i in I:
        if i[2]!=g: continue
        r+=f'<li><div class=h><b>{i[0]}</b><h4>{e(i[1])}</h4><span class="s {i[3]}">{ST[i[3]]}</span></div><p>{e(i[4])}</p><p class=c><strong>Criar ou mudar:</strong> {e(i[5])}</p></li>'
    return r
mx=max(n.values())
barras="".join(f'<a href="#g{g.lower()}"><span>{e(t)}</span><i style="width:{n[g]/mx*100:.0f}%"></i><b>{n[g]}</b></a>' for g,t,_ in G)
grupos="".join(f'<details id="g{g.lower()}" {"open" if g=="3A" else ""}><summary><span>{e(t)}</span><b>{n[g]} {"itens" if n[g]>1 else "item"}</b></summary><p class=lead>{e(d)}</p><ul class=items>{itens(g)}</ul></details>' for g,t,d in G)
perg=""
for k,(t,q,c,o) in enumerate(Q,1):
    ops="".join(f'<label><input type=radio name=q{k} id=q{k}-{j} value="{e(x)}"{" checked" if j==0 else ""}><span>{e(x)}{" <em>recomendada</em>" if j==0 else ""}</span></label>' for j,x in enumerate(o))
    perg+=f'<fieldset data-t="{e(t)}"><legend>{k}. {e(q)}</legend><small>{e(t)}</small>{f"<p>{e(c)}</p>" if c else ""}{ops}</fieldset>'
tpl=(pathlib.Path(__file__).parent/"modelo.html").read_text()
out=tpl.replace("{{BARRAS}}",barras).replace("{{GRUPOS}}",grupos).replace("{{PERGUNTAS}}",perg).replace("{{NQ}}",str(len(Q)))
assert "{{" not in out
(pathlib.Path(__file__).parent/"index.html").write_text(out)
print(dict(n),dict(s))
