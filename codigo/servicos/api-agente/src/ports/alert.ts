/** Something a person of the team has to look at. Ids and counts only (RNF-AGENTE-PRIV-002). */
export type Alert = (event: 'proposal.not_undone', fields: Readonly<Record<string, string | number>>) => void;
