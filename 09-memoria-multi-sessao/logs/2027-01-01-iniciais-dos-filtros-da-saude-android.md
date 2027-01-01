---
status: ativo
data: 2027-01-01
resumo: "Filtros de pessoa de Treinos e de Objetivos do Android usam o avatar comum, que não corta a inicial com a letra em 200% (DIV-2673)"
pedido: 98-prompt/2027-01-01-iniciais-dos-filtros-da-saude-android.md
---

# 2027-01-01: inicial inteira nos filtros de pessoa da Saúde, no Android

- Os filtros tinham um círculo próprio em cada módulo. Agora os dois usam `MfpMiniAvatar`, do design system, que já limita a letra ao círculo. O campo `HealthMember.initial`, que só servia a isso, saiu.
- Em Treinos, o leitor de tela deixa de ler a inicial antes do nome, como já era em Objetivos e na Alimentação.
- Teste: `MemberFilterLargeFontTest`, nos dois módulos, com a letra em 200%.
- **Falta:** capturas, portão, jornadas vencidas e PR, depois que a rodada r45 da Saúde no Android entrar na main.
