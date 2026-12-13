import { createContext, useContext, type ReactNode } from 'react';
import type { HttpClient } from '../http-client.ts';

/** `api` = `/api/*` (CQRS microservices); `agent` = `/agent/*` (api-agente, isolated). */
export type HttpClientName = 'api' | 'agent';
export type HttpClients = Readonly<Partial<Record<HttpClientName, HttpClient>>>;

const HttpClientsContext = createContext<HttpClients | null>(null);

export function HttpClientsProvider(props: { readonly clients: HttpClients; readonly children?: ReactNode }) {
  return <HttpClientsContext.Provider value={props.clients}>{props.children}</HttpClientsContext.Provider>;
}

export function useHttpClient(name: HttpClientName = 'api'): HttpClient {
  const clients = useContext(HttpClientsContext);
  const client = clients?.[name];
  if (!client) throw new Error(`HttpClient "${name}" not registered: wrap the tree with <HttpClientsProvider>.`);
  return client;
}
