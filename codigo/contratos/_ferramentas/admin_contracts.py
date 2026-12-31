#!/usr/bin/env python3
"""Admin (backoffice) contract catalog of My Family Pal: single source for the
`Admin<Name>` JSON Schemas in codigo/contratos/<service>/admin/ and for the tables of
03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md (ADR-0061).

Usage (repository root):
  python3 -I codigo/contratos/_ferramentas/admin_contracts.py generate   # writes schemas and catalog tables
  python3 -I codigo/contratos/_ferramentas/admin_contracts.py check      # fails if anything is out of date

Mirror contracts (`mirrors=`) copy the body/params/result of the public schema and add the
admin fields, so a change in the public contract shows up as a diff in `check`.
"""
import copy
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
CONTRACTS = os.path.join(ROOT, "codigo", "contratos")
CATALOG = os.path.join(ROOT, "03-arquitetura", "01-sistema", "03-cqrs-e-eventos", "catalogo-administrativo.md")
MATRIX = os.path.join(ROOT, "06-qualidade", "rastreabilidade", "README.md")


def _o(props, req=None):
    o = {"type": "object", "additionalProperties": False, "properties": props}
    o["required"] = list(props) if req is None else req
    if not o["required"]:
        del o["required"]
    return o


_ID = {"type": "string", "minLength": 1, "maxLength": 64, "description": "Identificador opaco (ULID)."}
_DT = {"type": "string", "format": "date-time"}
_ANY = {"description": "Valor do campo (nunca valor de dado sensível na trilha nem em logs)."}


def _public(path):
    with open(os.path.join(CONTRACTS, path), encoding="utf-8") as f:
        return json.load(f)


_FOOD = _public("nutrition/commands/CreateFood.v1.json")["properties"]
_FOOD_FIELDS = {k: v for k, v in _FOOD.items() if k != "familyId"}

DEFS = {
    "id": _ID,
    "cursor": {"type": "string", "minLength": 1, "maxLength": 512, "description": "Cursor opaco da próxima página."},
    "reasonCategory": {"type": "string", "enum": ["support", "privacy", "abuse", "data-correction", "other"],
                       "description": "Categoria do motivo (RN-BKO-VISAO-002): atendimento, privacidade, abuso, correção de dados, outro."},
    "role": {"type": "string", "enum": ["platform-admin", "support", "catalog-curator", "read-only"],
             "description": "Papel do operador (RN-BKO-ACESSO-007)."},
    "channel": {"type": "string", "enum": ["web", "api", "mcp"]},
    "usd": {"type": "number", "minimum": 0.5, "maximum": 20, "description": "Dólares por família por mês (RN-BKO-USOIA-003)."},
    "barcode": {"type": "string", "pattern": "^[0-9]{8,14}$"},
    "baseOrigin": {"type": "string", "enum": ["usda", "open-food-facts", "reviewed-suggestion", "team"],
                   "description": "Origem do item do catálogo base (RN-BKO-CATBASE-002; ADR-0046)."},
    "download": _o({"url": {"type": "string", "format": "uri"}, "fileName": {"type": "string", "maxLength": 200},
                    "sizeBytes": {"type": "integer", "minimum": 0}, "expiresAt": _DT}, ["url", "fileName", "expiresAt"]),
    "privacyRequest": _o({"number": {"type": "string", "minLength": 1, "maxLength": 40}, "receivedAt": {"type": "string", "format": "date"},
                          "dueAt": {"type": "string", "format": "date"}}, ["number", "receivedAt"]),
    "fieldChange": _o({"field": {"type": "string", "maxLength": 60}, "before": _ANY, "after": _ANY}, ["field"]),
    "hidden": _o({"hidden": {"const": True}, "reveal": _o({"command": {"const": "CMD-AdminRevealSensitiveData"}, "memberId": _ID})},
                 ["hidden"]),
    "limitCounts": _o({k: {"type": "integer", "minimum": 0} for k in ["toolCalls", "modelCalls", "duration", "inputTokens", "monthlyCap"]}, []),
    "baseFood": _o(dict({"baseFoodId": _ID, "origin": None, "status": {"type": "string", "enum": ["active", "inactive"]},
                         "verified": {"type": "boolean"}, "version": {"type": "integer", "minimum": 1}, "updatedAt": _DT}, **_FOOD_FIELDS),
                   ["baseFoodId", "origin", "status", "verified", "version", "name", "state", "basis", "values"]),
    "baseFoodChanges": _o(dict(_FOOD_FIELDS, status={"type": "string", "enum": ["active", "inactive"]}), []),
}
DEFS["baseFood"]["properties"]["origin"] = DEFS["baseOrigin"]
DEFS["baseFoodChanges"]["minProperties"] = 1
# Names of the loaded sources go past the 80 characters of a family food; a new name an operator gives keeps the 80.
DEFS["baseFood"]["properties"]["name"] = {"type": "string", "minLength": 1, "maxLength": 200}
# Measures of the loaded sources: names up to 60 characters and a whole turkey of 5.7 kg. A family's own measure keeps 40 and 5,000.
_BASE_MEASURES = json.loads(json.dumps(_FOOD_FIELDS["measures"]))
_BASE_MEASURES["items"]["properties"]["name"].update(maxLength=60, description="1 a 60 caracteres, sem espaços nas pontas.")
_BASE_MEASURES["items"]["properties"]["baseAmount"].update(maximum=10000)
for _def in ("baseFood", "baseFoodChanges"):
    DEFS[_def]["properties"]["measures"] = _BASE_MEASURES
# `null` takes the brand or the barcode off the item.
for _field in ("brand", "barcode"):
    DEFS["baseFoodChanges"]["properties"][_field] = {"oneOf": [_FOOD_FIELDS[_field], {"type": "null"}]}
# A suggestion makes a new item: its name is a new one.
DEFS["suggestionEdits"] = json.loads(json.dumps(DEFS["baseFoodChanges"]))
# A line of a batch brings back the name the export wrote, whatever its size: the 80 are checked when the name changes.
DEFS["baseFoodChanges"]["properties"]["name"] = dict(_FOOD_FIELDS["name"], maxLength=200, description="Nome novo: 1 a 80 caracteres, sem espaços nas pontas. O nome que o item já tem é aceito como está, até 200.")
DEFS["batchLine"] = _o({"op": {"type": "string", "enum": ["create", "update", "deactivate", "reactivate", "verify"]},
                        "baseFoodId": _ID, "barcode": DEFS["barcode"], "origin": DEFS["baseOrigin"], "fields": DEFS["baseFoodChanges"]}, ["op"])
DEFS["capException"] = _o({"familyId": _ID, "familyName": {"type": "string", "maxLength": 120}, "monthlyCapUsd": DEFS["usd"],
                           "until": {"oneOf": [{"type": "string", "format": "date"}, {"type": "null"}]},
                           "reasonCategory": DEFS["reasonCategory"], "reasonText": {"type": "string", "minLength": 1, "maxLength": 200},
                           "setBy": {"type": "string", "maxLength": 120}, "setAt": _DT},
                          ["familyId", "familyName", "monthlyCapUsd", "until", "reasonCategory", "reasonText", "setBy", "setAt"])
DEFS["sensitiveValue"] = {"anyOf": [DEFS["hidden"], {"description": "Resumo do item (forma do contrato público do módulo)."}]}
DEFS["reason"] = _o({"category": DEFS["reasonCategory"], "text": {"type": "string", "minLength": 1, "maxLength": 200,
                                                                  "description": "Texto livre ou número do caso; vai para a trilha, nunca para logs."}})
DEFS["preview"] = _o({"effect": {"type": "string", "maxLength": 500, "description": "Efeito em linguagem simples."},
                      "target": _o({"type": {"type": "string", "maxLength": 20}, "id": _ID, "label": {"type": "string", "maxLength": 120}}, ["type", "id"]),
                      "counts": {"type": "object", "additionalProperties": {"type": "integer", "minimum": 0}},
                      "confirmationId": {"type": "string", "minLength": 1, "maxLength": 128},
                      "expiresAt": _DT, "recentPasskeyRequired": {"type": "boolean"}},
                     ["effect", "target", "confirmationId", "expiresAt", "recentPasskeyRequired"])


def d(name): return copy.deepcopy(DEFS[name])
ID = d("id")
def s(maxlen=200, minlen=1): return {"type": "string", "minLength": minlen, "maxLength": maxlen}
def arr(items, mx=100, mn=0): return {"type": "array", "items": items, "minItems": mn, "maxItems": mx}
def obj(props, req=None):
    o = {"type": "object", "additionalProperties": False, "properties": props}
    if req is None: req = list(props)
    if req: o["required"] = req
    return o
DT = {"type": "string", "format": "date-time"}
DATE = {"type": "string", "format": "date"}
INT0 = {"type": "integer", "minimum": 0}
BOOL = {"type": "boolean"}
def enum(*v): return {"type": "string", "enum": list(v)}
def nullable(x): return {"oneOf": [x, {"type": "null"}]}
def role_list(mn=0): return dict(arr(d("role"), 4, mn), uniqueItems=True)   # a role appears once (code review cr01, BKO-012)

R_ALL = ["platform-admin", "support", "catalog-curator", "read-only"]
R_SAL = ["platform-admin", "support", "read-only"]
R_SA = ["platform-admin", "support"]
R_A = ["platform-admin"]
R_CA = ["platform-admin", "catalog-curator"]
R_CAL = ["platform-admin", "catalog-curator", "read-only"]

SERVICES = {
 "family": ("servico-identidade-familia", "catalogo-identidade-familia.md"),
 "nutrition": ("servico-alimentacao", "catalogo-alimentacao.md"),
 "health": ("servico-saude", "catalogo-saude-exercicios.md"),
 "agent": ("api-agente", "catalogo-assistente.md"),
 "backoffice": ("servico-backoffice", None),
}

# Each op: dict(kind=C|Q|E, svc, name, desc, roles, reason(bool), cls (read|reversible|no-undo|irreversible|config), sensitive(bool),
#   body/params (props, req), result (schema), events, rfs, tool, mirrors (public id) , extra)
OPS = []
def op(**k): OPS.append(k); return k

FAMILY_TARGET = {"familyId": ID}
MEMBER_TARGET = {"familyId": ID, "memberId": ID}

# ------------------------------------------------------------- family
op(kind="Q", svc="family", name="AdminSearchAccounts", desc="Busca usuários e famílias por e-mail exato, identificador ou parte do nome (mínimo de 3 letras); até 20 por página. O termo vai só para a trilha.",
   roles=R_SAL, reason=False, cls="read", tool="search_accounts",
   params=obj({"term": s(254, 3), "kind": enum("all", "user", "family"), "status": enum("any", "active", "blocked"), "cursor": d("cursor")}, ["term"]),
   result=obj({"items": arr(obj({"kind": enum("user", "family"), "id": ID, "name": s(120), "email": nullable(s(254)), "familyId": nullable(ID), "familyName": nullable(s(120)), "familyRole": nullable(enum("admin", "member", "pending", "dependent")), "memberCount": nullable(INT0), "createdAt": nullable(DT), "status": enum("active", "blocked"), "lastAccessAt": nullable(DT)}, ["kind", "id", "name", "status"]), 20), "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-VISAO-001", "RF-BKO-API-002"])
op(kind="Q", svc="family", name="AdminGetUser", desc="Ficha do usuário: conta, família e papel, estado e sessões ativas (tipo de aparelho e último uso, sem IP completo).",
   roles=R_SAL, reason=True, cls="read", tool="get_user",
   params=obj({"userId": ID}),
   result=obj({"userId": ID, "name": s(120), "email": s(254), "loginProviders": dict(arr(enum("google", "password"), 2), uniqueItems=True), "createdAt": nullable(DT), "lastAccessAt": nullable(DT), "status": enum("active", "blocked"),
              "block": nullable(obj({"since": DT, "by": s(120), "reasonCategory": d("reasonCategory")})), "locale": s(20), "unitSystem": enum("metric", "imperial"),
              "family": nullable(obj({"familyId": ID, "name": s(120), "role": enum("admin", "member", "dependent"), "joinedAt": DT})),
              "sessions": arr(obj({"device": enum("android", "ios", "web"), "lastUsedAt": DT}), 50),
              "openPrivacyRequests": arr(obj({**d("privacyRequest")["properties"], "exportId": ID}, ["number", "receivedAt", "exportId"]), 20)}, ["userId", "name", "email", "loginProviders", "createdAt", "lastAccessAt", "status", "block", "locale", "unitSystem", "family", "sessions", "openPrivacyRequests"]),
   rfs=["RF-BKO-VISAO-002", "RF-BKO-API-002"])
op(kind="Q", svc="family", name="AdminGetFamily", desc="Ficha da família: estado, membros (tipo, papel, situação, conta vinculada, responsáveis) e convites pendentes, sem o link.",
   roles=R_SAL, reason=True, cls="read", tool="get_family",
   params=obj({"familyId": ID}),
   result=obj({"familyId": ID, "name": s(120), "createdAt": nullable(DT), "status": enum("active", "blocked"), "hasActiveAdmin": {"type": "boolean", "description": "Falso quando nenhum administrador com conta ativa e não bloqueada pode cuidar da família (RF-BKO-VISAO-003 C03)."}, "block": nullable(obj({"since": DT, "by": s(120), "reasonCategory": d("reasonCategory")})),
              "members": arr(obj({"memberId": ID, "displayName": s(120), "kind": enum("adult", "dependent"), "role": enum("admin", "member", "dependent"), "status": enum("active", "pending"), "accountStatus": nullable(enum("active", "blocked")), "userId": nullable(ID), "email": nullable(s(254)), "guardians": arr(ID, 10), "lastAccessAt": nullable(DT)}, ["memberId", "displayName", "kind", "role", "status", "accountStatus", "userId", "guardians"]), 50),
              "invites": arr(obj({"inviteId": ID, "memberId": ID, "invitedName": s(120), "type": enum("join", "link"), "status": enum("valid", "expired"), "createdAt": DT, "expiresAt": DT}), 50)}),
   rfs=["RF-BKO-VISAO-003", "RF-BKO-API-002"])
op(kind="Q", svc="family", name="AdminGetFamilyTimeline", desc="Linha do tempo da família e das contas: eventos dos três serviços e ações da equipe, do mais recente, sem valores sensíveis; últimos 12 meses.",
   roles=R_SAL, reason=True, cls="read", tool="get_family_timeline",
   params=obj({"familyId": ID, "userId": ID, "types": arr(enum("account", "family", "nutrition", "health", "team"), 5), "cursor": d("cursor")}, []),
   result=obj({"items": arr(obj({"at": DT, "type": enum("account", "family", "nutrition", "health", "team"), "event": s(80), "summaryKey": s(120), "actor": obj({"type": enum("user", "operator", "system", "agent"), "name": nullable(s(120))}), "channel": nullable(enum("app", "web", "agent", "api", "mcp")), "subjectMemberId": nullable(ID), "subjectName": {**nullable(s(120)), "description": "Nome do membro de `subjectMemberId`, enquanto ele está na família."}, "reason": nullable(d("reason"))}, ["at", "type", "event", "summaryKey", "actor"]), 50), "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-VISAO-006"], extra_desc="`familyId` ou `userId` (um dos dois).")
op(kind="C", svc="family", name="AdminRevealSensitiveData", desc="Revela por 30 minutos, para o operador, os dados sensíveis de um membro (saúde ou dependente), em todos os canais.",
   roles=R_SA, reason=True, cls="reversible", tool="reveal_sensitive_data",
   body=obj(dict(MEMBER_TARGET), None), result=obj({"revealedUntil": DT}), events=["EVT-SensitiveDataRevealed"],
   rfs=["RF-BKO-VISAO-005", "RF-BKO-MCP-005"])
op(kind="C", svc="family", name="AdminBlockUser", desc="Bloqueia o usuário: encerra as sessões e impede novo login; nenhum dado muda.", roles=R_SA, reason=True, cls="reversible", tool="block_user",
   body=obj({"userId": ID}), events=["EVT-UserBlocked"], rfs=["RF-BKO-ACAO-001", "RF-BKO-API-006"])
op(kind="C", svc="family", name="AdminUnblockUser", desc="Desbloqueia o usuário (também é o Desfazer do bloqueio).", roles=R_SA, reason=True, cls="reversible", tool="unblock_user",
   body=obj({"userId": ID}), events=["EVT-UserUnblocked"], rfs=["RF-BKO-ACAO-001", "RF-BKO-ACAO-009", "RF-BKO-API-006"])
op(kind="C", svc="family", name="AdminBlockFamily", desc="Bloqueia a família: os adultos perdem o acesso e convites não podem ser aceitos; nenhum dado muda.", roles=R_SA, reason=True, cls="reversible", tool="block_family",
   body=obj(dict(FAMILY_TARGET)), events=["EVT-FamilyBlocked"], rfs=["RF-BKO-ACAO-002", "RF-BKO-API-006"])
op(kind="C", svc="family", name="AdminUnblockFamily", desc="Desbloqueia a família (também é o Desfazer do bloqueio).", roles=R_SA, reason=True, cls="reversible", tool="unblock_family",
   body=obj(dict(FAMILY_TARGET)), events=["EVT-FamilyUnblocked"], rfs=["RF-BKO-ACAO-002", "RF-BKO-ACAO-009", "RF-BKO-API-006"])
op(kind="C", svc="family", name="AdminEndUserSessions", desc="Encerra todas as sessões do usuário (o usuário entra de novo).", roles=R_SA, reason=True, cls="no-undo", tool="end_user_sessions",
   body=obj({"userId": ID}), result=obj({"endedSessions": INT0}), events=["EVT-UserSessionsEnded"], rfs=["RF-BKO-ACAO-003", "RF-BKO-API-006"])
op(kind="C", svc="family", name="AdminExportUserData", desc="Pedido do titular: gera o arquivo legível por máquina com os dados do usuário em todos os serviços, disponível por 7 dias só para quem o gerou.", roles=R_A, reason=True, cls="no-undo", tool="export_user_data",
   body=obj({"userId": ID, "privacyRequest": d("privacyRequest")}), result=obj({"exportId": ID, "status": enum("preparing")}), events=["EVT-UserDataExportRequested"], rfs=["RF-BKO-ACAO-007", "RF-BKO-API-006"])
op(kind="Q", svc="family", name="AdminGetUserDataExport", desc="Estado da exportação e o link de download (só para quem a gerou, por 7 dias).", roles=R_A, reason=True, cls="read", tool="get_user_data_export",
   params=obj({"exportId": ID}), result=obj({"exportId": ID, "status": enum("preparing", "ready", "expired", "failed"), "parts": arr(obj({"service": enum("family", "nutrition", "health", "planner", "notifications", "agent"), "status": enum("pending", "ready", "failed")}), 6), "download": nullable(d("download"))}),
   rfs=["RF-BKO-ACAO-007", "RF-BKO-MCP-006"])
op(kind="C", svc="family", name="AdminRevokeInvite", desc="Cancela um convite pendente (o link deixa de valer).", roles=R_SA, reason=True, cls="reversible", tool="cancel_invite", mirrors="CMD-RevokeInvite",
   rfs=["RF-BKO-ACAO-004", "RF-BKO-API-006"])
op(kind="C", svc="family", name="AdminPromoteMember", desc="Torna um adulto ativo administrador da família. Usa o caso de uso de `CMD-ChangeMemberRole` com `role` fixo em `admin`; o Desfazer é `CMD-AdminDemoteMember`.", roles=R_SA, reason=True, cls="reversible", tool="promote_member", mirrors="CMD-ChangeMemberRole",
   mirror_const={"role": "admin"}, rfs=["RF-BKO-ACAO-005", "RF-BKO-ACAO-009", "RF-BKO-API-006"])
op(kind="C", svc="family", name="AdminDemoteMember", desc="Desfaz a promoção: o administrador volta a membro. Usa o caso de uso de `CMD-ChangeMemberRole` com `role` fixo em `member` (não rebaixa o último administrador).", roles=R_SA, reason=True, cls="reversible", tool="demote_member", mirrors="CMD-ChangeMemberRole",
   mirror_const={"role": "member"}, rfs=["RF-BKO-ACAO-005", "RF-BKO-ACAO-009", "RF-BKO-API-006"])
op(kind="C", svc="family", name="AdminRemoveMember", desc="Remove um membro da família com as regras do módulo 01 (não remove o último administrador).", roles=R_SA, reason=True, cls="irreversible", tool="remove_member", mirrors="CMD-RemoveMember",
   rfs=["RF-BKO-ACAO-006", "RF-BKO-API-006", "RF-BKO-ACESSO-004"])
op(kind="C", svc="family", name="AdminDeleteUserAccount", desc="Pedido do titular: exclui a conta com as regras do módulo 01 (`RN-IDF-AUTH-010`); os dados pessoais são apagados em todos os serviços.", roles=R_A, reason=True, cls="irreversible", tool="delete_user_account", mirrors="CMD-DeleteUserAccount",
   mirror_extra={"userId": ID, "privacyRequest": d("privacyRequest")}, rfs=["RF-BKO-ACAO-008", "RF-BKO-API-006", "RF-BKO-ACESSO-004"])
# Member MCP access (ADR-0084): one member per call, never a family or a list (RN-BKO-MCPMEM-001).
MCP_CHANGE = obj({"at": DT, "change": enum("granted", "revoked"), "cause": enum("operator", "member-left", "member-removed", "account-deleted", "user-blocked"),
                  "by": nullable(s(120)), "reason": nullable(d("reason")), "channel": nullable(d("channel"))})
op(kind="Q", svc="family", name="AdminListMemberMcpAccess", desc="Membros com o MCP liberado: família, quem liberou, quando e o último uso, sem o que cada um pediu. Com `memberId` ou `userId`, só aquele membro, liberado ou não, com o histórico de liberações e retiradas.",
   roles=R_SAL, reason=False, cls="read", tool="list_member_mcp_access",
   params=obj({"memberId": ID, "userId": ID, "cursor": d("cursor")}, []),
   result=obj({"items": arr(obj({"familyId": ID, "familyName": s(120), "memberId": ID, "userId": ID, "memberName": s(120), "status": enum("granted", "not_granted"), "grantedBy": nullable(s(120)), "grantedAt": nullable(DT), "lastUsedAt": nullable(DT), "connectedClients": INT0,
                                "history": arr(MCP_CHANGE, 100)}, ["familyId", "familyName", "memberId", "userId", "memberName", "status", "grantedBy", "grantedAt", "lastUsedAt", "connectedClients"])), "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-MCPMEM-001", "RF-BKO-MCPMEM-003"])
op(kind="C", svc="family", name="AdminGrantMemberMcpAccess", desc="Libera o MCP para um único membro: adulto ativo com conta. Dependente, membro pendente e conta bloqueada são recusados (ADR-0084).", roles=R_A, reason=True, cls="config", tool="grant_member_mcp_access",
   body=obj(dict(MEMBER_TARGET)), result=obj({"grantedAt": DT}), events=["EVT-MemberMcpAccessGranted"], rfs=["RF-BKO-MCPMEM-001", "RF-BKO-MCPMEM-002"])
op(kind="C", svc="family", name="AdminRevokeMemberMcpAccess", desc="Retira o MCP de um membro e desconecta todos os clientes dele; vale na chamada seguinte. Liberar de novo exige conectar outra vez.", roles=R_A, reason=True, cls="no-undo", tool="revoke_member_mcp_access",
   body=obj(dict(MEMBER_TARGET)), result=obj({"disconnectedClients": INT0}), events=["EVT-MemberMcpAccessRevoked"], rfs=["RF-BKO-MCPMEM-002"])
# The services authorize by family: with the member they refuse a blocked account without knowing the accounts.
ACCOUNT_IN_FAMILY = obj({"userId": ID, "familyId": ID, "memberId": ID}, ["userId"])
for n, dsc, data, rfs in [
    ("MemberMcpAccessGranted", "MCP liberado para um membro.", dict(MEMBER_TARGET, userId=ID), ["RF-BKO-MCPMEM-001"]),
    ("MemberMcpAccessRevoked", "MCP retirado de um membro, por um operador ou pelo sistema (saída, remoção, exclusão ou bloqueio da conta; nesse caso `actor.type = system`).", dict(MEMBER_TARGET, userId=ID, cause=enum("operator", "member-left", "member-removed", "account-deleted", "user-blocked")), ["RF-BKO-MCPMEM-002"]),
    ("UserBlocked", "Usuário bloqueado por um operador: os serviços recusam o token dele e o app mostra a conta bloqueada. Com `familyId` e `memberId` quando ele está numa família.", ACCOUNT_IN_FAMILY, ["RF-BKO-ACAO-001"]),
    ("UserUnblocked", "Usuário desbloqueado. Com `familyId` e `memberId` quando ele está numa família.", ACCOUNT_IN_FAMILY, ["RF-BKO-ACAO-001"]),
    ("UserSessionsEnded", "Um operador encerrou as sessões do usuário: a ficha deixa de mostrar as que estavam abertas.", {"userId": ID}, ["RF-BKO-ACAO-003"]),
    ("FamilyBlocked", "Família bloqueada por um operador.", {"familyId": ID}, ["RF-BKO-ACAO-002"]),
    ("FamilyUnblocked", "Família desbloqueada.", {"familyId": ID}, ["RF-BKO-ACAO-002"]),
    ("SensitiveDataRevealed", "Revelação de dados sensíveis de um membro para um operador, com a validade; os outros serviços guardam a cópia até vencer (ADR-0061 item 4).", {"familyId": ID, "memberId": ID, "operatorId": ID, "revealedUntil": DT}, ["RF-BKO-VISAO-005"]),
    ("UserDataExportRequested", "Exportação de dados pedida: cada serviço grava a sua parte no local da exportação.", {"exportId": ID, "userId": ID}, ["RF-BKO-ACAO-007"]),
]:
    op(kind="E", svc="family", name=n, desc=dsc, data=data if data is ACCOUNT_IN_FAMILY else obj(data), rfs=rfs)

# ------------------------------------------------------------- nutrition and health: member data summary
def member_data(svc, items, rfs):
    op(kind="Q", svc=svc, name="AdminGetMemberData", desc=f"Resumo dos dados do membro neste módulo, para a ficha da família; os itens sensíveis voltam escondidos até a revelação.",
       roles=R_SAL, reason=True, cls="read", tool=f"get_member_data (module = {svc})",
       params=obj(dict(MEMBER_TARGET)),
       result=obj({"module": enum(svc), "items": arr(obj({"key": enum(*items), "sensitive": BOOL, "value": d("sensitiveValue")}), len(items))}), rfs=rfs)
member_data("nutrition", ["weeklyMenu", "recipes", "familyFoods", "macroTargets", "dietaryRestrictions", "foodDiaryToday"], ["RF-BKO-VISAO-004", "RF-BKO-API-002"])
member_data("health", ["workoutPlan", "workouts", "recentSessions", "goals", "lastProgress", "bodyAssessments"], ["RF-BKO-VISAO-004", "RF-BKO-API-002"])

# ------------------------------------------------------------- nutrition mirrors
for kind, n, sens, rfs, roles in [
  ("Q", "GetWeeklyMenu", False, ["RF-BKO-API-003"], R_SAL), ("C", "GenerateWeeklyMenu", False, ["RF-BKO-API-003"], R_SA), ("C", "UpdateMenuMeal", False, ["RF-BKO-API-003"], R_SA),
  ("Q", "SearchRecipes", False, ["RF-BKO-API-004"], R_SAL), ("Q", "GetRecipe", False, ["RF-BKO-API-004"], R_SAL), ("C", "CreateRecipe", False, ["RF-BKO-API-004"], R_SA), ("C", "UpdateRecipe", False, ["RF-BKO-API-004"], R_SA), ("C", "DeleteRecipe", False, ["RF-BKO-API-004"], R_SA),
  ("Q", "SearchFoods", False, ["RF-BKO-API-005"], R_SAL), ("Q", "GetFood", False, ["RF-BKO-API-005"], R_SAL), ("C", "CreateFood", False, ["RF-BKO-API-005"], R_SA), ("C", "UpdateFood", False, ["RF-BKO-API-005"], R_SA), ("C", "DeleteFood", False, ["RF-BKO-API-005"], R_SA),
  ("Q", "GetMemberMacroTargets", True, ["RF-BKO-API-005"], R_SAL), ("C", "SetMemberMacroTargets", True, ["RF-BKO-API-005"], R_SA),
  ("Q", "GetDietaryRestrictions", True, ["RF-BKO-API-005"], R_SAL), ("C", "SetDietaryRestrictions", True, ["RF-BKO-API-005"], R_SA),
  ("Q", "GetFoodDiary", True, ["RF-BKO-API-005"], R_SAL)]:
    op(kind=kind, svc="nutrition", name="Admin" + n, mirrors=("CMD-" if kind == "C" else "QRY-") + n, sensitive=sens, roles=roles, reason=True,
       cls="read" if kind == "Q" else ("destructive" if n.startswith("Delete") else "write"), tool="admin_" + __import__("re").sub(r"(?<!^)([A-Z])", r"_\1", n).lower(), rfs=rfs)
# health mirrors
for kind, n, rfs in [("Q", "ListWorkouts", []), ("Q", "GetWorkout", []), ("Q", "GetWorkoutPlan", []), ("C", "CreateWorkout", []), ("C", "UpdateWorkout", []), ("C", "DeleteWorkout", []), ("C", "SetWorkoutPlan", []),
                     ("Q", "ListGoals", []), ("Q", "GetGoal", []), ("C", "CreateGoal", []), ("C", "UpdateGoal", []), ("C", "DeleteGoal", []), ("Q", "GetProgressHistory", []), ("Q", "ListBodyAssessments", [])]:
    op(kind=kind, svc="health", name="Admin" + n, mirrors=("CMD-" if kind == "C" else "QRY-") + n, sensitive=True, roles=R_SAL if kind == "Q" else R_SA, reason=True,
       cls="read" if kind == "Q" else ("destructive" if n.startswith("Delete") else "write"), tool="admin_" + __import__("re").sub(r"(?<!^)([A-Z])", r"_\1", n).lower(), rfs=["RF-BKO-API-009"])

# ------------------------------------------------------------- nutrition base catalog
BASEFOOD_SUM = obj({"baseFoodId": ID, "name": s(200), "brand": nullable(s(80)), "barcode": nullable(d("barcode")), "category": s(40), "origin": d("baseOrigin"), "status": enum("active", "inactive"), "verified": BOOL, "energyKcalPer100": {"type": "number", "minimum": 0}, "state": enum("solid", "liquid"), "version": {"type": "integer", "minimum": 1}}, ["baseFoodId", "name", "category", "origin", "status", "verified", "state", "version"])
op(kind="Q", svc="nutrition", name="AdminSearchBaseFoods", desc="Busca no catálogo base por nome, marca, código de barras ou id, com filtros de estado, selo e origem.", roles=R_ALL, reason=False, cls="read", tool="search_base_catalog",
   params=obj({"term": s(120, 2), "status": enum("active", "inactive", "any"), "verified": BOOL, "origin": d("baseOrigin"), "category": s(40), "cursor": d("cursor"), "limit": {"type": "integer", "minimum": 1, "maximum": 100}}, []),
   result=obj({"items": arr(BASEFOOD_SUM, 100), "total": INT0, "nextCursor": nullable(d("cursor"))}), rfs=["RF-BKO-CATBASE-001"])
op(kind="C", svc="nutrition", name="AdminExportBaseFoods", desc="Exporta o resultado da busca do catálogo base em CSV, no formato do arquivo de lote; o link vale poucos minutos.", roles=R_ALL, reason=False, cls="read", tool="export_base_catalog",
   body=obj({"term": s(120, 2), "status": enum("active", "inactive", "any"), "verified": BOOL, "origin": d("baseOrigin"), "category": s(40)}, []),
   result=obj({"items": INT0, "download": d("download")}), events=[], rfs=["RF-BKO-CATBASE-001"])
op(kind="Q", svc="nutrition", name="AdminGetBaseFood", desc="Item do catálogo base com todos os campos e o histórico de versões (operador, canal, lote, campos antes e depois, motivo); a carga do repositório aparece com o canal `system`.", roles=R_ALL, reason=False, cls="read", tool="get_base_food",
   params=obj({"baseFoodId": ID, "cursor": d("cursor")}, ["baseFoodId"]),
   result=obj({"item": d("baseFood"), "history": arr(obj({"version": {"type": "integer", "minimum": 1}, "at": DT, "by": s(120), "channel": enum("web", "api", "mcp", "system"), "batchId": nullable(ID), "reason": nullable(s(200)), "changes": arr(d("fieldChange"), 50)}, ["version", "at", "by", "channel", "batchId", "changes"]), 100), "nextCursor": nullable(d("cursor"))}, ["item", "history"]),
   rfs=["RF-BKO-CATBASE-001", "RF-BKO-CATBASE-008"])
op(kind="C", svc="nutrition", name="AdminUpdateBaseFood", desc="Corrige um item do catálogo base, ou o desativa e reativa; gera nova versão. Mudar valor nutricional tira o selo, salvo `labelChecked`.", roles=R_CA, reason=True, cls="reversible", tool="update_base_food",
   body=obj({"baseFoodId": ID, "expectedVersion": {"type": "integer", "minimum": 1}, "changes": d("baseFoodChanges"), "labelChecked": BOOL}, ["baseFoodId", "expectedVersion", "changes"]),
   result=obj({"version": {"type": "integer", "minimum": 2}, "verified": BOOL}), events=["EVT-BaseFoodChanged"], rfs=["RF-BKO-CATBASE-005", "RF-BKO-CATBASE-004", "RF-BKO-CATBASE-008"])
BATCH_STATE = enum("uploading", "validating", "preview-ready", "preview-expired", "applying", "applied", "failed", "discarded")
LINE_ERROR = enum("negative", "required", "invalid", "operation", "state", "not-found", "repeated-row", "duplicate-barcode", "changed-after-preview", "changed-after-batch", "same-name")
BATCH_OP = enum("create", "update", "deactivate", "reactivate", "verify")
BATCH = obj({"batchId": ID, "kind": enum("change", "undo", "suggestions"), "operations": dict(arr(BATCH_OP, 5), uniqueItems=True), "reason": nullable(s(200)), "fileName": nullable(s(200)), "submittedBy": s(120), "submittedAt": DT, "channel": d("channel"), "state": BATCH_STATE,
             "progress": obj({"done": INT0, "total": INT0}), "counts": obj({"lines": INT0, "valid": dict(INT0, description="Linhas que mudam o catálogo ao aplicar: não inclui as sem mudança nem as inválidas."), "invalid": INT0, "created": INT0, "updated": INT0, "unchanged": INT0, "applied": INT0, "skipped": dict(INT0, description="Linhas que ficaram de fora: item alterado depois da prévia ou, no desfazer, depois do lote.")}, ["lines", "valid", "invalid"]),
             "failure": nullable(obj({"code": enum("too-many-lines", "file-too-large", "missing-column", "unknown-column", "unreadable-file", "internal"), "field": nullable(s(60))})),
             "previewExpiresAt": nullable(DT), "undoUntil": nullable(DT), "undoOf": nullable(ID), "undoneBy": nullable(ID), "report": nullable(d("download"))},
            ["batchId", "kind", "submittedBy", "submittedAt", "channel", "state", "progress", "counts"])
op(kind="C", svc="nutrition", name="AdminCreateCatalogBatchUpload", desc="Pede um endereço de envio para um arquivo de lote grande (CSV UTF-8 do modelo oficial ou JSON Lines).", roles=R_CA, reason=False, cls="no-undo", tool="create_catalog_batch_upload",
   body=obj({"fileName": s(200), "contentType": enum("text/csv", "application/x-ndjson"), "sizeBytes": {"type": "integer", "minimum": 1, "maximum": 20971520}}),
   result=obj({"uploadId": ID, "uploadUrl": {"type": "string", "format": "uri"}, "expiresAt": DT}), events=[], rfs=["RF-BKO-CATBASE-002"])
op(kind="C", svc="nutrition", name="AdminSubmitCatalogBatch", desc="Envia um lote (até 10.000 linhas, por `uploadId` ou conteúdo) e gera a prévia linha a linha, sem efeito; a prévia vale 24 horas. É a primeira etapa do lote.", roles=R_CA, reason=True, cls="no-undo", tool="submit_catalog_batch",
   body={**obj({"uploadId": ID, "lines": arr(d("batchLine"), 10000, 1)}, []), "oneOf": [{"required": ["uploadId"]}, {"required": ["lines"]}]},
   result=obj({"batchId": ID, "state": enum("validating")}), events=[], rfs=["RF-BKO-CATBASE-002", "RF-BKO-CATBASE-004", "RF-BKO-MCP-006"], extra_desc="`uploadId` ou `lines` (um dos dois).")
op(kind="Q", svc="nutrition", name="AdminListCatalogBatches", desc="Lotes dos últimos 30 dias, do mais recente.", roles=R_CAL, reason=False, cls="read", tool="list_catalog_batches",
   params=obj({"state": BATCH_STATE, "cursor": d("cursor")}, []), result=obj({"items": arr(BATCH, 100), "nextCursor": nullable(d("cursor"))}), rfs=["RF-BKO-CATBASE-003", "RF-BKO-CATBASE-008"])
op(kind="Q", svc="nutrition", name="AdminGetCatalogBatch", desc="Estado, andamento, contagens e as linhas da prévia ou do resultado (antes e depois, erros), com filtro; o relatório completo é um arquivo para baixar.", roles=R_CAL, reason=False, cls="read", tool="get_catalog_batch",
   params=obj({"batchId": ID, "lines": enum("none", "all", "invalid", "changed"), "cursor": d("cursor")}, ["batchId"]),
   result=obj({"batch": BATCH, "lines": arr(obj({"line": {"type": "integer", "minimum": 1}, "baseFoodId": nullable(ID), "barcode": nullable(d("barcode")), "name": nullable(s(200)), "op": nullable(BATCH_OP), "result": enum("valid", "unchanged", "invalid", "applied", "skipped", "rejected"), "errors": dict(arr(obj({"code": LINE_ERROR, "field": nullable(s(60))}), 20), description="Motivos da linha. `same-name` é só aviso: a linha continua válida (RN-BKO-CATBASE-003)."), "changes": arr(d("fieldChange"), 50)}, ["line", "result", "errors", "changes"]), 100), "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-CATBASE-002", "RF-BKO-CATBASE-003", "RF-BKO-CATBASE-008", "RF-BKO-MCP-006"])
op(kind="C", svc="nutrition", name="AdminApplyCatalogBatch", desc="Aplica as linhas válidas de uma prévia dentro do prazo; item alterado depois da prévia é rejeitado. Aplicar de novo não repete nada.", roles=R_CA, reason=True, cls="no-undo", tool="apply_catalog_batch",
   body=obj({"batchId": ID}), result=obj({"batchId": ID, "state": enum("applying", "applied")}), events=["EVT-BaseFoodChanged", "EVT-CatalogBatchApplied"], rfs=["RF-BKO-CATBASE-003", "RF-BKO-CATBASE-004"])
op(kind="C", svc="nutrition", name="AdminUndoCatalogBatch", desc="Gera o lote inverso de um lote aplicado há até 30 dias (com prévia): volta cada item à versão anterior e desativa os criados; item alterado depois é pulado.", roles=R_CA, reason=True, cls="no-undo", tool="undo_catalog_batch",
   body=obj({"batchId": ID}), result=obj({"undoBatchId": ID, "state": enum("validating")}), events=[], rfs=["RF-BKO-CATBASE-007"])
op(kind="Q", svc="nutrition", name="AdminListFoodSuggestions", desc="Fila de produtos cadastrados pelas famílias sem correspondência no código, sem identificar família ou usuário, da mais antiga.", roles=R_CA, reason=False, cls="read", tool="list_food_suggestions",
   params=obj({"cursor": d("cursor")}, []),
   result=obj({"items": arr(obj({"suggestionId": ID, "barcode": nullable(d("barcode")), "name": s(120), "brand": nullable(s(80)), "energyKcalPer100": {"type": "number", "minimum": 0}, "proteinGPer100": {"type": "number", "minimum": 0}, "carbsGPer100": {"type": "number", "minimum": 0}, "fatGPer100": {"type": "number", "minimum": 0}, "state": enum("solid", "liquid"), "familiesCount": {"type": "integer", "minimum": 1}, "firstSeenAt": DT, "possibleDuplicateOf": nullable(ID)}, ["suggestionId", "name", "state", "familiesCount", "firstSeenAt", "possibleDuplicateOf"]), 100), "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-CATBASE-006"])
op(kind="C", svc="nutrition", name="AdminReviewFoodSuggestions", desc="Aprova (cria item `sugestao-revisada`), rejeita (com motivo) ou junta com um item existente uma ou várias sugestões; várias de uma vez viram um lote.", roles=R_CA, reason=True, cls="no-undo", tool="review_food_suggestions",
   body=obj({"decisions": arr(obj({"suggestionId": ID, "decision": enum("approve", "reject", "duplicate"), "duplicateOf": ID, "edits": d("suggestionEdits")}, ["suggestionId", "decision"]), 1000, 1)}),
   result=obj({"approved": INT0, "rejected": INT0, "merged": INT0, "batchId": nullable(ID)}), events=["EVT-BaseFoodChanged"], rfs=["RF-BKO-CATBASE-006"])
op(kind="E", svc="nutrition", name="BaseFoodChanged", desc="Item do catálogo base criado, corrigido, desativado, reativado ou verificado (nova versão); receitas que usam o item recalculam.", data=obj({"baseFoodId": ID, "version": {"type": "integer", "minimum": 1}, "change": enum("created", "updated", "deactivated", "reactivated", "verified"), "batchId": nullable(ID)}), rfs=["RF-BKO-CATBASE-005"])
op(kind="E", svc="nutrition", name="CatalogBatchApplied", desc="Lote do catálogo base terminou de aplicar (inclui o lote inverso do desfazer).", data=obj({"batchId": ID, "kind": enum("change", "undo", "suggestions"), "applied": INT0, "skipped": INT0}), rfs=["RF-BKO-CATBASE-003", "RF-BKO-CATBASE-007"])

# ------------------------------------------------------------- agent (api-agente)
LIMITS = obj({"toolCalls": {"type": "integer", "minimum": 1, "maximum": 20}, "modelCalls": {"type": "integer", "minimum": 1, "maximum": 12}, "durationSeconds": {"type": "integer", "minimum": 10, "maximum": 120},
              "inputTokens": {"type": "integer", "minimum": 5000, "maximum": 100000}, "transientRetries": {"type": "integer", "minimum": 0, "maximum": 2}, "corrections": {"type": "integer", "minimum": 0, "maximum": 3}})
# Who last changed each setting; null while it still has the value of the repository.
LAST_CHANGES = obj({k: nullable(obj({"at": DT, "by": s(120)})) for k in ["monthlyCap", *LIMITS["properties"]]})
op(kind="Q", svc="agent", name="AdminGetAssistantUsageSettings", desc="Parâmetros em vigor: teto mensal padrão, exceções por família e limites por pedido, com quem mudou e quando.", roles=R_SAL, reason=False, cls="read", tool="get_assistant_usage_settings",
   params=obj({"cursor": d("cursor")}, []),
   result=obj({"monthlyCapUsd": d("usd"), "requestLimits": LIMITS, "exceptions": arr(d("capException"), 100), "lastChanges": LAST_CHANGES, "nextCursor": nullable(d("cursor"))}, ["monthlyCapUsd", "requestLimits", "exceptions", "lastChanges"]), rfs=["RF-BKO-USOIA-001"])
op(kind="C", svc="agent", name="AdminSetAssistantMonthlyCap", desc="Altera o teto mensal padrão por família (USD 0,50 a 20,00); vale em até 1 minuto. A prévia (`dryRun`) diz quantas famílias ficam sem o assistente.", roles=R_A, reason=True, cls="config", tool="set_assistant_monthly_cap",
   body=obj({"monthlyCapUsd": d("usd")}), result=obj({"previous": d("usd"), "current": d("usd"), "familiesOverCap": INT0}),
   preview_counts={"familiesLosing": "Famílias que ficam sem o assistente agora.", "familiesReturning": "Famílias que voltam a ter o assistente agora.",
                   "estimatedCostBeforeUsd": "Estimativa do custo do mês com o teto de hoje, em dólares inteiros.", "estimatedCostAfterUsd": "A mesma estimativa com o teto novo."}, events=[], rfs=["RF-BKO-USOIA-002"])
LABEL = {"type": "string", "minLength": 1, "maxLength": 120, "description": "Nome que as listas do painel e a trilha mostram. Sem ele, mostram o id."}
op(kind="C", svc="agent", name="AdminSetFamilyAssistantCapException", desc="Define ou troca a exceção de teto de uma família (valor, data final opcional); uma por família.", roles=R_A, reason=True, cls="config", tool="set_family_assistant_cap_exception",
   body=obj({"familyId": ID, "familyName": LABEL, "monthlyCapUsd": d("usd"), "until": DATE}, ["familyId", "monthlyCapUsd"]), result=obj({"exception": d("capException")}), events=[], rfs=["RF-BKO-USOIA-003"])
op(kind="C", svc="agent", name="AdminRemoveFamilyAssistantCapException", desc="Remove a exceção de teto de uma família; passa a valer o teto padrão.", roles=R_A, reason=True, cls="reversible", tool="remove_family_assistant_cap_exception",
   body=obj({"familyId": ID}), events=[], rfs=["RF-BKO-USOIA-003"])
op(kind="C", svc="agent", name="AdminSetAssistantRequestLimits", desc="Altera os limites por pedido do agente (ADR-0063 §7); campos omitidos ficam como estão.", roles=R_A, reason=True, cls="config", tool="set_assistant_request_limits",
   body=obj({"limits": dict(LIMITS, required=[])}), result=obj({"previous": LIMITS, "current": LIMITS}),
   preview_counts={k: f"Pedidos dos últimos 7 dias que pararam em `{k}`; só quando esse limite muda (SIN-IA-14)." for k in ["toolCalls", "modelCalls", "durationSeconds", "inputTokens"]}, events=[], rfs=["RF-BKO-USOIA-004"])
op(kind="Q", svc="agent", name="AdminGetAssistantUsage", desc="Consumo do mês: de uma família (custo, % do teto, cortes por limite) ou o resumo e o ranking das famílias mais perto do teto. Nunca conteúdo de conversa.", roles=R_SAL, reason="optional", cls="read", tool="get_assistant_usage",
   params=obj({"familyId": ID, "month": {"type": "string", "pattern": "^\\d{4}-\\d{2}$"}, "cursor": d("cursor")}, []),
   result=obj({"month": s(7), "summary": obj({"costUsd": {"type": "number", "minimum": 0}, "activeFamilies": INT0, "averagePerActiveFamilyUsd": {"type": "number", "minimum": 0}, "targetPerFamilyUsd": d("usd"), "familiesAtCap": INT0,
                                                        "usageBands": obj({"upTo50": INT0, "from50To80": INT0, "from80To100": INT0, "atCap": INT0}), "limitedRequests": d("limitCounts")}),
               "families": arr(obj({"familyId": ID, "familyName": s(120), "costUsd": {"type": "number", "minimum": 0}, "capUsd": d("usd"), "capSource": enum("default", "exception"), "percentOfCap": {"type": "number", "minimum": 0}, "available": BOOL, "resetsOn": DATE, "limitedRequests": d("limitCounts")}), 100),
               "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-USOIA-005"], reason_required_with="familyId", extra_desc="Com `familyId`, `families` traz só ela e o motivo é obrigatório; sem `familyId`, traz o ranking e o motivo é opcional.")
op(kind="Q", svc="agent", name="AdminListAssistantSettingChanges", desc="Histórico das mudanças de parâmetro (valor anterior, novo, operador ou sistema, canal, motivo), para voltar a um valor anterior.", roles=R_SAL, reason=False, cls="read", tool="list_assistant_setting_changes",
   params=obj({"cursor": d("cursor")}, []),
   result=obj({"items": arr(obj({"at": DT, "setting": enum("monthlyCap", "familyException", "requestLimit"), "familyId": nullable(ID), "field": nullable(s(40)), "previous": {"type": ["number", "string", "null"]}, "current": {"type": ["number", "string", "null"]}, "by": s(120), "channel": nullable(d("channel")), "reason": nullable(s(200))}, ["at", "setting", "previous", "current", "by"]), 100), "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-USOIA-006"])

# Platform controls of the assistant (ADR-0072): pause per person or family, confirmation that can only be raised.
CONF_LEVEL = enum("none", "simple", "reinforced")
PAUSE = obj({"scope": enum("user", "family"), "userId": nullable(ID), "userName": nullable(s(120)), "familyId": ID, "familyName": s(120), "until": nullable(DATE), "reasonCategory": d("reasonCategory"), "reasonText": s(200), "setBy": s(120), "setAt": DT},
            ["scope", "userId", "userName", "familyId", "familyName", "until", "reasonCategory", "reasonText", "setBy", "setAt"])
# Detections of ADR-0072 section 4 (SIN-IA-17): counts only, never conversation content.
ALERT = obj({"kind": enum("service-refusals", "executor-blocks", "third-party-content", "limited-requests", "early-monthly-cap"), "userId": nullable(ID), "userName": nullable(s(120)), "familyId": ID, "familyName": s(120),
             "detectedAt": DT, "counts": obj({"serviceRefusals": INT0, "executorBlocks": INT0, "limitedRequests": INT0})},
            ["kind", "userId", "userName", "familyId", "familyName", "detectedAt", "counts"])
# What raises each alert (ADR-0072 §4). For `early-monthly-cap`, the threshold is the day of the month.
ALERT_RULE = obj({"kind": enum("service-refusals", "executor-blocks", "third-party-content", "limited-requests", "early-monthly-cap"), "threshold": {"type": "integer", "minimum": 1}, "window": enum("ten-minutes", "day", "month")})
OVERRIDE = obj({"tool": s(80), "contractLevel": enum("none", "simple", "reinforced", "conditional"), "level": CONF_LEVEL, "until": nullable(DATE), "setBy": s(120), "setAt": DT,
                "confirmedShare30d": nullable({"type": "number", "minimum": 0, "maximum": 1}), "cards30d": INT0},
               ["tool", "contractLevel", "level", "until", "setBy", "setAt"])
op(kind="Q", svc="agent", name="AdminListAssistantControls", desc="Pausas do assistente, alertas de segurança (só contagens, SIN-IA-17) e confirmações a mais em vigor (ADR-0072), com a proporção de cartões confirmados em 30 dias por ferramenta (SIN-IA-03).", roles=R_SAL, reason=False, cls="read", tool="list_assistant_controls",
   params=obj({"familyId": ID, "cursor": d("cursor")}, []),
   result=obj({"pauses": arr(PAUSE, 100), "alerts": arr(ALERT, 100), "alertRules": arr(ALERT_RULE, 10), "confirmationOverrides": arr(OVERRIDE, 100), "tools": arr(obj({"tool": s(80), "contractLevel": enum("none", "simple", "reinforced", "conditional"), "cards30d": INT0, "confirmedShare30d": nullable({"type": "number", "minimum": 0, "maximum": 1}), "flaggedForReview": BOOL}, ["tool", "contractLevel", "cards30d", "confirmedShare30d", "flaggedForReview"]), 100), "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-USOIA-007", "RF-BKO-USOIA-008"])
op(kind="C", svc="agent", name="AdminSuspendAssistant", desc="Pausa o assistente de uma pessoa ou de uma família inteira, com motivo e data final opcional; vale em até 1 minuto (ADR-0072 §2).", roles=R_A, reason=True, cls="config", tool="suspend_assistant",
   body=obj({"scope": enum("user", "family"), "familyId": ID, "familyName": LABEL, "userId": ID, "userName": LABEL, "until": DATE}, ["scope", "familyId"]), result=obj({"pause": PAUSE}), events=[], rfs=["RF-BKO-USOIA-007"])
op(kind="C", svc="agent", name="AdminResumeAssistant", desc="Retira a pausa do assistente de uma pessoa ou família antes do prazo.", roles=R_A, reason=True, cls="config", tool="resume_assistant",
   body=obj({"scope": enum("user", "family"), "familyId": ID, "userId": ID}, ["scope", "familyId"]), events=[], rfs=["RF-BKO-USOIA-007"])
op(kind="C", svc="agent", name="AdminSetToolConfirmationOverride", desc="Exige confirmação a mais numa ferramenta do assistente, só acima do nível do contrato (ADR-0072 §3); valor menor é recusado.", roles=R_A, reason=True, cls="config", tool="set_tool_confirmation_override",
   body=obj({"tool": s(80), "level": enum("simple", "reinforced"), "until": DATE}, ["tool", "level"]), result=obj({"override": OVERRIDE}), events=[], rfs=["RF-BKO-USOIA-008"])
op(kind="C", svc="agent", name="AdminRemoveToolConfirmationOverride", desc="Retira a confirmação a mais de uma ferramenta; volta o nível do contrato.", roles=R_A, reason=True, cls="config", tool="remove_tool_confirmation_override",
   body=obj({"tool": s(80)}), events=[], rfs=["RF-BKO-USOIA-008"])

# ------------------------------------------------------------- backoffice (operators, clients, audit)
OPERATOR = obj({"operatorId": ID, "name": s(120), "email": s(254), "roles": role_list(1), "status": enum("invited", "active", "deactivated"), "factors": obj({"passkeys": INT0, "totp": BOOL}), "lastAccessAt": nullable(DT), "invitedAt": nullable(DT), "inviteExpiresAt": nullable(DT)},
               ["operatorId", "name", "email", "roles", "status", "factors", "lastAccessAt"])
op(kind="Q", svc="backoffice", name="AdminGetMyOperator", desc="O operador do token: nome, papéis, métodos cadastrados e a validade da passkey recente; o frontend e o MCP montam a navegação e as ferramentas por ele.", roles=R_ALL, reason=False, cls="read", tool="get_my_operator",
   params=obj({}, []), result=obj({"operator": OPERATOR, "channel": d("channel"), "recentPasskeyUntil": nullable(DT), "sessionExpiresAt": DT}), rfs=["RF-BKO-ACESSO-003", "RF-BKO-ACESSO-007", "RF-BKO-MCP-003"])
op(kind="Q", svc="backoffice", name="AdminListOperators", desc="Operadores do ambiente, com papéis, métodos e situação.", roles=R_A, reason=False, cls="read", tool="list_operators",
   params=obj({"status": enum("invited", "active", "deactivated"), "cursor": d("cursor")}, []), result=obj({"items": arr(OPERATOR, 100), "nextCursor": nullable(d("cursor"))}), rfs=["RF-BKO-ACESSO-006"])
op(kind="C", svc="backoffice", name="AdminInviteOperator", desc="Convida um operador (e-mail do domínio da equipe, papel inicial); o convite vale 72 horas. O e-mail de um operador desativado o reativa, com o mesmo `operatorId`.", roles=R_A, reason=True, cls="reversible", passkey=True, tool="invite_operator",
   body=obj({"email": {"type": "string", "maxLength": 254, "pattern": "^[^@\\s]+@my-family-pal\\.com$"}, "name": s(120), "roles": role_list(1)}), result=obj({"operatorId": ID, "inviteExpiresAt": DT}), events=[], rfs=["RF-BKO-ACESSO-006", "RF-BKO-ACESSO-002"])
op(kind="C", svc="backoffice", name="AdminChangeOperatorRoles", desc="Troca os papéis de um operador; vale na próxima chamada em todos os canais. Sempre resta um administrador da plataforma ativo.", roles=R_A, reason=True, cls="reversible", passkey=True, tool="change_operator_roles",
   body=obj({"operatorId": ID, "roles": role_list(1)}), result=obj({"previous": role_list(), "current": role_list()}), events=[], rfs=["RF-BKO-ACESSO-006", "RF-BKO-ACESSO-007"])
op(kind="C", svc="backoffice", name="AdminDeactivateOperator", desc="Desativa um operador: as sessões e os clientes dele são revogados agora; o histórico na trilha fica.", roles=R_A, reason=True, cls="irreversible", tool="deactivate_operator",
   body=obj({"operatorId": ID}), result=obj({"revokedClients": INT0}), events=[], rfs=["RF-BKO-ACESSO-006", "RF-BKO-ACESSO-004", "RF-BKO-MCP-007"])
op(kind="C", svc="backoffice", name="AdminResetOperatorFactors", desc="Redefine os métodos de um operador que perdeu os dois; gera um convite novo de 72 horas.", roles=R_A, reason=True, cls="irreversible", tool="reset_operator_factors",
   body=obj({"operatorId": ID}), result=obj({"inviteExpiresAt": DT}), events=[], rfs=["RF-BKO-ACESSO-008", "RF-BKO-ACESSO-004"])
op(kind="C", svc="backoffice", name="AdminSignOutEverywhere", desc="Sai de todos os aparelhos e clientes do próprio operador (revoga os tokens de renovação).", roles=R_ALL, reason=False, cls="no-undo", tool="sign_out_everywhere",
   body=obj({}, []), result=obj({"revokedClients": INT0}), events=[], rfs=["RF-BKO-ACESSO-005"])
# The page the link of the MCP opens. Dashboard only: an AI client may not approve its own request (RN-BKO-MCP-004, DEC-1460).
op(kind="Q", svc="backoffice", name="AdminGetActionRequest", desc="A ação que um cliente MCP pediu e que espera a passkey do próprio operador: cliente, operação, alvo, efeito e motivo. Pedido vencido, já usado ou de outro operador responde como inexistente.", roles=R_ALL, reason=False, cls="read", web_only=True,
   params=obj({"requestId": s(128)}), result=obj({"requestId": s(128), "client": s(80), "operation": s(80), "target": obj({"label": s(120)}), "effect": s(500), "reason": nullable(d("reason")), "approved": BOOL, "expiresAt": DT}), rfs=["RF-BKO-MCP-004", "RF-BKO-ACESSO-004"])
op(kind="C", svc="backoffice", name="AdminApproveActionRequest", desc="Aprova com a passkey uma ação pedida por um cliente MCP. Vale só para aquele pedido, uma vez, até ele vencer; quem executa é o cliente, ao confirmar de novo.", roles=R_ALL, reason=False, cls="config", web_only=True,
   body=obj({"requestId": s(128)}), result=obj({"client": s(80), "expiresAt": DT}), events=[], rfs=["RF-BKO-MCP-004", "RF-BKO-ACESSO-004"])
CLIENT = obj({"connectionId": ID, "operatorId": ID, "operatorName": s(120), "client": s(80), "kind": enum("frontend", "api", "mcp"), "device": nullable(s(120)), "connectedAt": DT, "lastUsedAt": nullable(DT), "current": BOOL}, ["connectionId", "operatorId", "operatorName", "client", "kind", "connectedAt", "lastUsedAt", "current"])
op(kind="Q", svc="backoffice", name="AdminListConnectedClients", desc="Conexões de clientes (frontend, scripts, clientes MCP): do próprio operador; de todos, para o administrador da plataforma.", roles=R_ALL, reason=False, cls="read", tool="list_connected_clients",
   params=obj({"operatorId": ID, "cursor": d("cursor")}, []), result=obj({"items": arr(CLIENT, 100), "registeredClients": arr(obj({"client": s(80), "kind": enum("api", "mcp"), "redirect": nullable(s(200))}), 20), "nextCursor": nullable(d("cursor"))}),
   rfs=["RF-BKO-MCP-007"])
op(kind="C", svc="backoffice", name="AdminRevokeConnectedClient", desc="Revoga uma conexão de cliente (os próprios; de qualquer operador, para o administrador da plataforma).", roles=R_ALL, reason=False, cls="no-undo", tool="revoke_connected_client",
   body=obj({"connectionId": ID}), events=[], rfs=["RF-BKO-MCP-007"])
# Dashboard only: Cognito tells and deletes the passkeys only with the operator's own token of the web client.
PASSKEY = obj({"passkeyId": s(1400), "name": s(120), "createdAt": DT})
op(kind="Q", svc="backoffice", name="AdminListMyPasskeys", desc="As passkeys do próprio operador: o nome que o login dá a cada uma e quando foi cadastrada, da mais nova para a mais antiga.", roles=R_ALL, reason=False, cls="read", web_only=True,
   params=obj({}), result=obj({"items": arr(PASSKEY, 20)}), rfs=["RF-BKO-ACESSO-008"])
op(kind="C", svc="backoffice", name="AdminRemoveMyPasskey", desc="Remove uma passkey do próprio operador, que deixa de entrar na hora. A última não pode ser removida.", roles=R_ALL, reason=False, cls="irreversible", web_only=True,
   body=obj({"passkeyId": s(1400)}), events=[], rfs=["RF-BKO-ACESSO-008", "RF-BKO-ACESSO-004"])
AUDIT = obj({"auditId": ID, "at": DT, "operatorId": ID, "operatorName": s(120), "roles": role_list(), "channel": d("channel"), "client": s(80), "operation": s(80), "target": obj({"type": enum("user", "family", "member", "baseFood", "batch", "operator", "client", "setting", "audit", "none"), "id": nullable(ID), "label": nullable(s(120))}),
             "reason": nullable(d("reason")), "outcome": enum("done", "refused", "failed"), "errorCode": nullable(s(60)), "correlationId": s(80), "recentPasskey": BOOL, "changes": arr(d("fieldChange"), 50)},
            ["auditId", "at", "operatorId", "operatorName", "roles", "channel", "client", "operation", "target", "reason", "outcome", "errorCode", "correlationId"])
op(kind="Q", svc="backoffice", name="AdminSearchAuditLog", desc="Consulta a trilha por operador, alvo, operação, canal e período; Suporte e Curador veem só as próprias ações. A consulta também é registrada.", roles=R_ALL, reason=False, cls="read", tool="search_audit_log",
   params=obj({"operatorId": ID, "targetId": ID, "operation": s(80), "channel": d("channel"), "onlyActions": BOOL, "from": DT, "to": DT, "cursor": d("cursor")}, []),
   result=obj({"items": arr(AUDIT, 100), "nextCursor": nullable(d("cursor"))}), rfs=["RF-BKO-AUDIT-002", "RF-BKO-AUDIT-001"])
op(kind="C", svc="backoffice", name="AdminExportAuditLog", desc="Gera um CSV com os eventos do filtro, para baixar; a exportação também entra na trilha.", roles=R_A, reason=True, cls="no-undo", tool="export_audit_log",
   body=obj({"filter": obj({"operatorId": ID, "targetId": ID, "operation": s(80), "channel": d("channel"), "onlyActions": BOOL, "from": DT, "to": DT}, ["from", "to"])}), result=obj({"events": INT0, "download": d("download")}), events=[], rfs=["RF-BKO-AUDIT-002", "RF-BKO-MCP-006"])

# ---------------------------------------------------------------------------------------- engine
CLASSES = {
    # class: (confirmation, recent passkey, destructive, read-only)
    "read": ("none", False, False, True),
    "reversible": ("two-step", False, False, False),
    "write": ("two-step", False, False, False),
    "no-undo": ("two-step", False, False, False),
    "destructive": ("two-step", False, True, False),
    "irreversible": ("two-step", True, True, False),
    "config": ("two-step", True, False, False),
}
CONFIRM_OVERRIDE = {
    "AdminApproveActionRequest": "none",  # the page already shows the effect, and it is itself the confirmation
    "AdminCreateCatalogBatchUpload": "none",
    "AdminSubmitCatalogBatch": "batch-preview",
    "AdminUndoCatalogBatch": "batch-preview",
    "AdminApplyCatalogBatch": "batch-preview",
}
EVENT_CONSUMERS = {
    "UserBlocked": ["servico-alimentacao", "servico-saude", "servico-tarefas-e-calendario"],
    "UserUnblocked": ["servico-alimentacao", "servico-saude", "servico-tarefas-e-calendario"],
    "FamilyBlocked": ["servico-alimentacao", "servico-saude", "servico-tarefas-e-calendario"],
    "FamilyUnblocked": ["servico-alimentacao", "servico-saude", "servico-tarefas-e-calendario"],
    "UserSessionsEnded": ["projeções"],
    "SensitiveDataRevealed": ["servico-alimentacao", "servico-saude"],
    "MemberMcpAccessGranted": ["projeções"],
    "MemberMcpAccessRevoked": ["projeções"],
    "UserDataExportRequested": ["servico-alimentacao", "servico-saude", "servico-tarefas-e-calendario", "servico-notificacoes", "api-agente"],
    "BaseFoodChanged": ["servico-alimentacao (busca e recálculo de receitas)"],
    "CatalogBatchApplied": ["servico-alimentacao (relatório do lote)"],
}
HEADER_PARAMS = ("term", "reason")
ROLE_PT = {"platform-admin": "Admin da plataforma", "support": "Suporte", "catalog-curator": "Curador", "read-only": "Leitura"}
KIND_DIR = {"C": "commands", "Q": "queries", "E": "events"}
PREFIX = {"C": "CMD", "Q": "QRY", "E": "EVT"}


def cid(op):
    return f"{PREFIX[op['kind']]}-{op['name']}"


def schema_path(op):
    return os.path.join(op["svc"], "admin", KIND_DIR[op["kind"]], f"{op['name']}.v1.json")


def _mirror(op):
    pub_kind = "commands" if op["kind"] == "C" else "queries"
    pub_name = op["mirrors"].split("-", 1)[1]
    pub = _public(f"{op['svc']}/{pub_kind}/{pub_name}.v1.json")
    return pub


def build(op):
    name, svc, kind = op["name"], op["svc"], op["kind"]
    base = {"$schema": "https://json-schema.org/draft/2020-12/schema",
            "$id": f"https://my-family-pal.com/contracts/{svc}/admin/{KIND_DIR[kind]}/{name}.v1.json",
            "title": name}
    if kind == "E":
        base["description"] = op["desc"] + " Schema do campo `data` do envelope."
        base["x-contract"] = {"id": cid(op), "service": svc, "type": f"mfp.{svc}.{name}.v1",
                              "envelope": "CloudEvents 1.0 (03-arquitetura/01-sistema/03-cqrs-e-eventos, seção 4), com `actor.type = operator`",
                              "consumers": EVENT_CONSUMERS.get(name, []), "requirements": op["rfs"], "status": "proposto"}
        base.update(copy.deepcopy(op["data"]))
        return base
    pub = _mirror(op) if op.get("mirrors") else None
    desc = op.get("desc") or f"Espelho administrativo de `{op['mirrors']}`: {pub['description']}"
    if op.get("mirrors") and op.get("desc"):
        desc = f"Espelho administrativo de `{op['mirrors']}`. " + desc
    if op.get("extra_desc"):
        desc += " " + op["extra_desc"]
    cls = op["cls"]
    confirm, passkey, destructive, readonly = CLASSES[cls]
    passkey = op.get("passkey", passkey)  # gives access to the backoffice (RN-BKO-ACESSO-005)
    confirm = CONFIRM_OVERRIDE.get(name, confirm)
    sensitive = bool(op.get("sensitive"))
    reason = op.get("reason", False)
    route = f"{'POST' if kind == 'C' else 'GET'} /api/{svc}/v1/{KIND_DIR[kind]}/{name}"
    events = op.get("events")
    if events is None and pub is not None:
        events = pub["x-contract"].get("events", [])
    xc = {"id": cid(op), "service": svc, "route": route, "host": "admin.<domínio> (API administrativa, pool do backoffice)",
          "authorization": "operador com papel " + ", ".join(ROLE_PT[r] for r in op["roles"]) + ("" if not reason else ("; motivo obrigatório" if reason is True else "; motivo opcional")),
          "requirements": op["rfs"], "status": "proposto"}
    if kind == "C":
        xc["events"] = events or []
    if pub is not None:
        xc["mirrorOf"] = op["mirrors"]
    base["description"] = desc
    base["x-contract"] = xc
    base["x-admin"] = {"roles": op["roles"], "reason": "required" if reason is True else ("optional" if reason else "none"),
                       "confirmation": confirm, "recentPasskey": passkey, "sensitive": sensitive,
                       "requiresActiveReveal": sensitive and kind == "C", "audit": True}
    # `tool: null`: the dashboard only (RN-BKO-MCP-002).
    base["x-mcp"] = {"tool": None if op.get("web_only") else op["tool"], "annotations": {"readOnlyHint": readonly, "destructiveHint": destructive}}
    base["x-assistant"] = {"exposed": False, "tool": None, "confirmation": "none",
                           "description": "Não exposto ao assistente da família: operação do backoffice (ADR-0061, ADR-0062)."}
    base["type"] = "object"
    base["additionalProperties"] = False
    if kind == "C":
        if pub is not None:
            props = copy.deepcopy(pub["properties"])
            req = list(pub.get("required", []))
            for k, v in (op.get("mirror_extra") or {}).items():
                props[k] = copy.deepcopy(v)
                req.append(k)
            # One public command, two admin operations with one meaning each (code review cr01, BKO-009).
            for k, v in (op.get("mirror_const") or {}).items():
                props[k] = {"const": v, "description": f"Fixo em `{v}` nesta operação."}
        else:
            props = copy.deepcopy(op["body"]["properties"])
            req = list(op["body"].get("required", []))
        if reason:
            props["reason"] = DEFS["reason"]
            if reason is True:
                req.append("reason")
        if confirm == "two-step":
            props["dryRun"] = {"type": "boolean", "description": "true: não executa; devolve a prévia com `confirmationId` (RN-BKO-MCP-004)."}
            props["confirmationId"] = {"type": "string", "minLength": 1, "maxLength": 128,
                                       "description": "Id da prévia (uso único, 5 minutos, mesmo operador e mesmos parâmetros). Obrigatório para executar, em todos os canais (DEC-181)."}
        base["properties"] = props
        if req:
            base["required"] = req
        if confirm == "two-step":
            # DEC-181: the API enforces the two steps on every channel. A dry run carries no
            # confirmationId; an execution must carry the one the dry run returned.
            base["if"] = {"properties": {"dryRun": {"const": True}}, "required": ["dryRun"]}
            base["then"] = {"not": {"required": ["confirmationId"]}}
            base["else"] = {"required": ["confirmationId"]}
        # One of several bodies (e.g. a batch by `uploadId` or by `lines`): kept beside `required`.
        if pub is None and op["body"].get("oneOf"):
            base["oneOf"] = copy.deepcopy(op["body"]["oneOf"])
        if op.get("preview_counts"):
            # Names of the `counts` this command gives in its preview.
            base["x-preview-counts"] = dict(op["preview_counts"])
        if op.get("result"):
            base["x-result"] = copy.deepcopy(op["result"])
        elif pub is not None and pub.get("x-result"):
            base["x-result"] = copy.deepcopy(pub["x-result"])
    else:
        if pub is not None:
            params = copy.deepcopy(pub["properties"]["params"])
            result = copy.deepcopy(pub["properties"]["result"])
        else:
            params = copy.deepcopy(op["params"])
            result = copy.deepcopy(op["result"])
        if reason:
            params["properties"]["reason"] = DEFS["reason"]
            if reason is True:
                params.setdefault("required", []).append("reason")
            elif op.get("reason_required_with"):
                # Optional reason that becomes required with a parameter (code review cr01, BKO-011).
                params["if"] = {"required": [op["reason_required_with"]]}
                params["then"] = {"required": ["reason"]}
        # The search term and the reason never travel in the URL (RN-BKO-VISAO-001, RN-BKO-AUDIT-002; code review cr01,
        # BKO-007): they go in the X-Mfp-Admin-Params header, which no log, trace nor telemetry records.
        in_header = [k for k in HEADER_PARAMS if k in params["properties"]]
        if in_header:
            xc["headerParams"] = {"header": "X-Mfp-Admin-Params", "params": in_header,
                                  "encoding": "JSON em base64url, com os mesmos campos e regras de `params`"}
        if sensitive:
            result = {"anyOf": [result, DEFS["hidden"]],
                      "description": "Sem revelação ativa do operador para o membro, volta `{\"hidden\": true}` (RN-BKO-VISAO-005)."}
        base["properties"] = {"params": params, "result": result}
        base["required"] = ["params", "result"]
    return base


def render(obj):
    return json.dumps(obj, ensure_ascii=False, indent=2) + "\n"


def readme(svc):
    ops = [o for o in OPS if o["svc"] == svc]
    lines = [f"# contratos/{svc}/admin", "",
             f"JSON Schema (draft 2020-12) dos contratos administrativos `Admin<Nome>` de {SVC_TITLE[svc]}, usados só pela API de gestão do backoffice "
             "(host `admin.<domínio>`; ADR-0061). Casa legível: "
             "[`catalogo-administrativo.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md).", "",
             "**Gerados** por [`_ferramentas/admin_contracts.py`](../../_ferramentas/admin_contracts.py): não edite à mão; mude o gerador e rode `generate`. "
             "Além de `x-contract`, cada schema traz `x-admin` (papéis, motivo, confirmação, passkey recente, dado sensível), `x-mcp` (ferramenta e anotações) "
             "e `x-assistant.exposed = false`. Validação: compilam no Ajv 2020 (`ajv/dist/2020` + `ajv-formats`).", "",
             "| Contrato | O que faz | Ferramenta MCP | Requisitos |", "|---|---|---|---|"]
    for o in ops:
        sc = build(o)
        what = o.get("desc") or f"Espelho de `{o['mirrors']}`."
        if o.get("mirrors") and o.get("desc"):
            what = f"Espelho de `{o['mirrors']}`. " + o["desc"]
        tool = f"`{o['tool']}`" if o.get("tool") else "—"
        lines.append(f"| [`{cid(o)}`]({KIND_DIR[o['kind']]}/{o['name']}.v1.json) | {what} | {tool} | {', '.join(o['rfs'])} |")
    return "\n".join(lines) + "\n"


def all_schemas():
    files = {schema_path(op): render(build(op)) for op in OPS}
    for svc in SVC_TITLE:
        files[os.path.join(svc, "admin", "README.md")] = readme(svc)
    return files


# ---------------------------------------------------------------------------------------- catalog
SVC_TITLE = {
    "family": "`servico-identidade-familia` (slug `family`)",
    "nutrition": "`servico-alimentacao` (slug `nutrition`)",
    "health": "`servico-saude` (slug `health`)",
    "agent": "`api-agente` (slug `agent`)",
    "backoffice": "Backoffice (slug `backoffice`: operadores, clientes conectados e trilha)",
}
CONF_PT = {"none": "nenhuma", "two-step": "duas etapas", "batch-preview": "prévia do lote"}


def _inputs(schema, kind):
    props = schema["properties"] if kind == "C" else schema["properties"]["params"]["properties"]
    return ", ".join(f"`{k}`" for k in props if k not in ("dryRun", "confirmationId", "reason")) or "—"


def _tool(o):
    return f"`{o['tool']}`" if o.get("tool") else "— (só o painel)"


def tables():
    out = []
    for svc in SVC_TITLE:
        ops = [o for o in OPS if o["svc"] == svc]
        out.append(f"### {SVC_TITLE[svc]}\n")
        out.append(f"Schemas: [`codigo/contratos/{svc}/admin/`](../../../codigo/contratos/{svc}/admin/README.md).\n")
        for kind, title in (("C", "Commands"), ("Q", "Queries"), ("E", "Eventos")):
            sel = [o for o in ops if o["kind"] == kind]
            if not sel:
                continue
            out.append(f"#### {title}\n")
            if kind == "E":
                out.append("| ID | Fato | Dados | Consumidores | Requisitos |")
                out.append("|---|---|---|---|---|")
                for o in sel:
                    sc = build(o)
                    out.append(f"| `{cid(o)}` | {o['desc']} | {', '.join('`'+k+'`' for k in sc['properties'])} | {', '.join(EVENT_CONSUMERS.get(o['name'], [])) or '—'} | {', '.join(o['rfs'])} |")
                out.append("")
                continue
            if kind == "C":
                out.append("| ID | Papéis | Entrada principal | Eventos | Confirmação | Ferramenta MCP | Requisitos |")
            else:
                out.append("| ID | Papéis | Parâmetros | Motivo | Sensível | Ferramenta MCP | Requisitos |")
            out.append("|---|---|---|---|---|---|---|")
            for o in sel:
                sc = build(o)
                xa = sc["x-admin"]
                roles = ", ".join(ROLE_PT[r] for r in o["roles"])
                mirror = f" (espelho de `{o['mirrors']}`)" if o.get("mirrors") else ""
                rfs = ", ".join(o["rfs"])
                if kind == "C":
                    conf = CONF_PT[xa["confirmation"]] + (" + passkey" if xa["recentPasskey"] else "") + ("; exige revelação" if xa["requiresActiveReveal"] else "")
                    ev = ", ".join(f"`{e}`" for e in sc["x-contract"]["events"]) or "—"
                    out.append(f"| `{cid(o)}`{mirror} | {roles} | {_inputs(sc, 'C')} | {ev} | {conf} | {_tool(o)} | {rfs} |")
                else:
                    mot = {"required": "sim", "optional": "opcional", "none": "não"}[xa["reason"]]
                    out.append(f"| `{cid(o)}`{mirror} | {roles} | {_inputs(sc, 'Q')} | {mot} | {'sim' if xa['sensitive'] else 'não'} | {_tool(o)} | {rfs} |")
            out.append("")
    return "\n".join(out)


def counts():
    c = {k: sum(1 for o in OPS if o["kind"] == k) for k in "CQE"}
    return c


# ---------------------------------------------------------------------------------------- matrix
ALL_EX = "todas as operações do catálogo administrativo (ex.: `QRY-AdminGetFamily`, `CMD-AdminBlockUser`)"
MATRIX_OVERRIDE = {
    "RF-BKO-ACESSO-001": "`QRY-AdminGetMyOperator` (login no pool do backoffice)",
    "RF-BKO-ACESSO-002": "`CMD-AdminInviteOperator`, `QRY-AdminGetMyOperator` (cadastro dos métodos no pool do backoffice)",
    "RF-BKO-API-001": "`QRY-AdminGetMyOperator`; " + ALL_EX,
    "RF-BKO-API-007": ALL_EX,
    "RF-BKO-API-008": ALL_EX,
    "RF-BKO-MCP-001": "`QRY-AdminGetMyOperator`, `QRY-AdminListConnectedClients`",
    "RF-BKO-MCP-002": ALL_EX,
    "RF-BKO-MCP-004": "todos os commands com confirmação em duas etapas (ex.: `CMD-AdminBlockUser`, `CMD-AdminRemoveMember`)",
    "RF-BKO-MCP-008": ALL_EX,
    # Not operations of the management API: public contracts of the service, behind the test key (DEC-1205).
    "RF-BKO-ACESSO-009": "`CMD-CreateTestOperator`, `CMD-DeleteTestOperator`",
    "RF-BKO-AUDIT-001": ALL_EX + "; `QRY-AdminSearchAuditLog`",
    "RF-BKO-AUDIT-003": "`QRY-AdminSearchAuditLog`, `CMD-AdminExportAuditLog`",
}
EXTRA_RF = {
    "RF-BKO-ACESSO-004": [o for o in OPS if o["kind"] == "C" and CLASSES[o["cls"]][1]],
    "RF-BKO-ACAO-009": [o for o in OPS if o["svc"] == "family" and o.get("cls") == "reversible" and o["kind"] == "C" and o["name"] != "AdminRevealSensitiveData"],
}


def matrix_cells():
    cells = {}
    for o in OPS:
        if o["kind"] == "E":
            continue
        for rf in o["rfs"]:
            cells.setdefault(rf, []).append(cid(o))
    for rf, ops in EXTRA_RF.items():
        for o in ops:
            if cid(o) not in cells.setdefault(rf, []):
                cells[rf].append(cid(o))
    res = {rf: ", ".join(f"`{c}`" for c in v) for rf, v in cells.items()}
    res.update(MATRIX_OVERRIDE)
    return res


def matrix_text(text):
    cells = matrix_cells()
    missing = []

    def sub(m):
        cols = m.group(0).split(" | ")
        rf = cols[0][2:].strip()
        if rf not in cells:
            missing.append(rf)
            return m.group(0)
        cols[3] = cells[rf]
        return " | ".join(cols)
    new = re.sub(r"^\| RF-BKO-[A-Z]+-\d{3} \|.*$", sub, text, flags=re.M)
    return new, missing


# ---------------------------------------------------------------------------------------- main
BEGIN, END = "<!-- admin-contracts:begin -->", "<!-- admin-contracts:end -->"


def catalog_text(text):
    a, b = text.index(BEGIN) + len(BEGIN), text.index(END)
    return text[:a] + "\n\n" + tables() + "\n" + text[b:]


def main(argv):
    mode = argv[1] if len(argv) > 1 else "check"
    problems = []
    names = [cid(o) + "@" + o["svc"] for o in OPS]
    if len(names) != len(set(names)):
        problems.append("duplicate contract id in the same service")
    expected = all_schemas()
    on_disk = set()
    for svc in SVC_TITLE:
        for dp, _, fs in os.walk(os.path.join(CONTRACTS, svc, "admin")):
            on_disk.update(os.path.relpath(os.path.join(dp, f), CONTRACTS) for f in fs if f.endswith(".json"))
    with open(CATALOG, encoding="utf-8") as f:
        cat = f.read()
    with open(MATRIX, encoding="utf-8") as f:
        mtx = f.read()
    new_cat = catalog_text(cat)
    new_mtx, missing = matrix_text(mtx)
    if missing:
        problems.append("matrix rows without contracts: " + ", ".join(missing))
    if mode == "generate":
        for rel in on_disk - set(expected):
            os.remove(os.path.join(CONTRACTS, rel))
        for rel, body in expected.items():
            p = os.path.join(CONTRACTS, rel)
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, "w", encoding="utf-8") as f:
                f.write(body)
        with open(CATALOG, "w", encoding="utf-8") as f:
            f.write(new_cat)
        with open(MATRIX, "w", encoding="utf-8") as f:
            f.write(new_mtx)
        c = counts()
        print(f"{c['C']} commands, {c['Q']} queries, {c['E']} events written")
    else:
        for rel, body in expected.items():
            p = os.path.join(CONTRACTS, rel)
            if not os.path.exists(p) or open(p, encoding="utf-8").read() != body:
                problems.append(f"out of date: {rel}")
        for rel in on_disk - set(expected):
            problems.append(f"not in the catalog: {rel}")
        if new_cat != cat:
            problems.append("catalogo-administrativo.md tables out of date")
        if new_mtx != mtx:
            problems.append("matrix Contratos column out of date")
    for p in problems:
        print("ERROR:", p)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
