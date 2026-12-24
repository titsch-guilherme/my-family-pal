import { createContext, useContext, type ReactNode } from 'react';
import type { HttpClient, StreamingHttpClient } from '../http-client.ts';

/** `api` = `/api/*` (CQRS microservices); `agent` = `/agent/*` (api-agente, isolated). */
export type HttpClientName = 'api' | 'agent';
export type HttpClients = { readonly api?: HttpClient; readonly agent?: StreamingHttpClient };

const HttpClientsContext = createContext<HttpClients | null>(null);

export function HttpClientsProvider(props: { readonly clients: HttpClients; readonly children?: ReactNode }) {
  return <HttpClientsContext.Provider value={props.clients}>{props.children}</HttpClientsContext.Provider>;
}

export function useHttpClient(name?: 'api'): HttpClient;
export function useHttpClient(name: 'agent'): StreamingHttpClient;
export function useHttpClient(name: HttpClientName = 'api'): HttpClient {
  const clients = useContext(HttpClientsContext);
  const client = clients?.[name];
  if (!client) throw new Error(`HttpClient "${name}" not registered: wrap the tree with <HttpClientsProvider>.`);
  return client;
}
