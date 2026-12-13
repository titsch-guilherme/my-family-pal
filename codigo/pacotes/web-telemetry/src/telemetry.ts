// Porta de telemetria (ADR-0012: CloudWatch RUM na web; ADR-0014: sem dados pessoais).
// Regras: atributos só primitivos; nomes de rota em forma de template (`/invite/:token`);
// nada de nome, e-mail, token, texto digitado ou dado de saúde.

export type TelemetryValue = string | number | boolean;
export type TelemetryAttributes = Readonly<Record<string, TelemetryValue>>;

export interface Telemetry {
  /** Evento de produto/técnico, ex.: `remote.load_failed`. Nome em `dominio.acao` (snake_case). */
  event(name: string, attributes?: TelemetryAttributes): void;
  /** Erro capturado (boundary, falha de remote, HttpError). Só nome/tipo/status são enviados. */
  error(error: unknown, attributes?: TelemetryAttributes): void;
  /** Visualização de página; `routeTemplate` já normalizado (ver `toRouteTemplate` em @mfp/web-navigation). */
  pageView(routeTemplate: string, attributes?: TelemetryAttributes): void;
  /** Medida numérica (ms, bytes...). */
  measure(name: string, value: number, attributes?: TelemetryAttributes): void;
}

export const noopTelemetry: Telemetry = Object.freeze({
  event() {},
  error() {},
  pageView() {},
  measure() {},
});

/** Envia para vários destinos (ex.: console em dev + RUM). Falha de um destino não afeta os outros. */
export function combineTelemetry(...sinks: readonly Telemetry[]): Telemetry {
  const each = (fn: (t: Telemetry) => void) => {
    for (const sink of sinks) {
      try {
        fn(sink);
      } catch {
        // telemetria nunca derruba o app
      }
    }
  };
  return {
    event: (name, attributes) => each((t) => t.event(name, attributes)),
    error: (error, attributes) => each((t) => t.error(error, attributes)),
    pageView: (route, attributes) => each((t) => t.pageView(route, attributes)),
    measure: (name, value, attributes) => each((t) => t.measure(name, value, attributes)),
  };
}

/**
 * Telemetria cujo destino ainda está carregando (ex.: o SDK do RUM, importado sob demanda para não pesar no
 * bundle inicial). Guarda até `limit` chamadas e as repassa quando o destino fica pronto; se o carregamento
 * falhar, descarta tudo em silêncio (telemetria nunca derruba o app).
 */
export function createDeferredTelemetry(target: Promise<Telemetry>, limit = 100): Telemetry {
  let ready: Telemetry | undefined;
  let queue: Array<(t: Telemetry) => void> | undefined = [];
  target.then(
    (t) => {
      ready = t;
      const pending = queue ?? [];
      queue = undefined;
      for (const call of pending) {
        try {
          call(t);
        } catch {
          // idem
        }
      }
    },
    () => {
      ready = noopTelemetry;
      queue = undefined;
    },
  );
  const each = (call: (t: Telemetry) => void) => {
    if (ready) {
      try {
        call(ready);
      } catch {
        // idem
      }
    } else if (queue && queue.length < limit) queue.push(call);
  };
  return {
    event: (name, attributes) => each((t) => t.event(name, attributes)),
    error: (error, attributes) => each((t) => t.error(error, attributes)),
    pageView: (route, attributes) => each((t) => t.pageView(route, attributes)),
    measure: (name, value, attributes) => each((t) => t.measure(name, value, attributes)),
  };
}
