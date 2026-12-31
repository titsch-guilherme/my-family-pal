// CDK app of one environment (07-devops/infra-como-codigo): `cdk deploy -c env=dev --all`.
// The account id comes from `.env` (MFP_AWS_ACCOUNT_<ENV>) or the CLI profile; it is never committed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, AspectPriority, Aspects, Tags, Validations } from 'aws-cdk-lib';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { AwsSolutionsChecks } from 'cdk-nag';
import type { Construct } from 'constructs';
import { NoLocalModeGuard } from '../aspects/no-local-mode-guard.ts';
import { ObservabilityGuard } from '../aspects/observability-guard.ts';
import { RequiredTags } from '../aspects/required-tags.ts';
import { launchedWebAppModules, validate, type EnvConfig } from '../envs/_schema.ts';
import { ApiStack } from '../lib/api-stack.ts';
import { BackofficeIdentityStack } from '../lib/backoffice-identity-stack.ts';
import { BackofficeWebStack, backofficeApiParameter, backofficeClientParameter } from '../lib/backoffice-web-stack.ts';
import { BackofficeDataStack } from '../lib/services/backoffice-data-stack.ts';
import { BackofficeStack } from '../lib/services/backoffice-stack.ts';
import { McpBackofficeStack } from '../lib/services/mcp-backoffice-stack.ts';
import { McpMembersStack } from '../lib/services/mcp-members-stack.ts';
import { CiRunnersStack } from '../lib/ci-runners-stack.ts';
import { DataStack } from '../lib/data-stack.ts';
import { DnsStack } from '../lib/dns-stack.ts';
import { EdgeStack } from '../lib/edge-stack.ts';
import { FlagsStack } from '../lib/flags-stack.ts';
import { IdentityStack } from '../lib/identity-stack.ts';
import { MessagingStack } from '../lib/messaging-stack.ts';
import { acknowledgeNagFindings } from '../lib/nag.ts';
import { MonitoringStack } from '../lib/monitoring-stack.ts';
import { ObservabilityStack, rumMonitorParameter, type RumApp } from '../lib/observability-stack.ts';
import { PreviewStack } from '../lib/preview-stack.ts';
import { AgenteDataStack, photoOrigin } from '../lib/services/agente-data-stack.ts';
import { AgenteStack, agentApiParameter } from '../lib/services/agente-stack.ts';
import { AlimentacaoDataStack } from '../lib/services/alimentacao-data-stack.ts';
import { AlimentacaoStack } from '../lib/services/alimentacao-stack.ts';
import { IdentidadeFamiliaDataStack } from '../lib/services/identidade-familia-data-stack.ts';
import { IdentidadeFamiliaStack } from '../lib/services/identidade-familia-stack.ts';
import type { ManagementAccess } from '../lib/services/management-access.ts';
import { NotificacoesDataStack } from '../lib/services/notificacoes-data-stack.ts';
import { NotificacoesStack } from '../lib/services/notificacoes-stack.ts';
import { SaudeDataStack } from '../lib/services/saude-data-stack.ts';
import { SaudeStack } from '../lib/services/saude-stack.ts';
import { TarefasECalendarioDataStack } from '../lib/services/tarefas-e-calendario-data-stack.ts';
import { TarefasECalendarioStack } from '../lib/services/tarefas-e-calendario-stack.ts';
import { ListaDeEsperaDataStack } from '../lib/services/lista-de-espera-data-stack.ts';
import { ListaDeEsperaStack } from '../lib/services/lista-de-espera-stack.ts';

// Loads the repo `.env` (gitignored) without overriding what is already set.
try {
  for (const line of readFileSync(join(import.meta.dirname, '..', '..', '..', '.env'), 'utf8').split('\n')) {
    const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    const [, key, value] = match ?? [];
    if (key && value !== undefined && !(key in process.env)) process.env[key] = value.replace(/^["']|["']$/g, '');
  }
} catch {
  // No .env: the account comes from the CLI profile (CDK_DEFAULT_ACCOUNT).
}

const app = new App();
const envName = app.node.tryGetContext('env') ?? 'dev';
const configs: Record<string, () => Promise<EnvConfig>> = {
  dev: async () => (await import('../envs/dev.ts')).dev,
  prod: async () => (await import('../envs/prod.ts')).prod,
};
const load = configs[envName];
if (!load) throw new Error(`Unknown environment "${envName}".`);
const config = validate(await load());
const version = app.node.tryGetContext('version') ?? process.env.MFP_VERSION ?? 'local';

const env = { account: config.account, region: config.region };
const name = (layer: string) => `mfp-${config.name}-${layer}`;
type Layer = 'edge' | 'data' | 'messaging' | 'identity' | 'api' | 'service' | 'observability';
type Classification = 'public' | 'internal' | 'personal' | 'sensitive-health';
const stack = <T extends object>(suffix: string, layer: Layer, component: string, classification: Classification, make: (id: string) => T): T => {
  const created = make(name(suffix));
  const scope = created as unknown as import('constructs').IConstruct;
  Tags.of(scope).add('layer', layer);
  Tags.of(scope).add('component', component);
  Tags.of(scope).add('data-classification', classification);
  return created;
};

// dev has a zone of its own, delegated from the apex; prod writes in the apex zone of `mfp-shared` (role
// `mfp-dns-prod-writer`), so it has no dns stack.
const dns = config.name === 'prod' ? undefined : stack('dns', 'edge', 'platform', 'public', (id) => new DnsStack(app, id, config, { env }));
const data = stack('data', 'data', 'platform', 'personal', (id) => new DataStack(app, id, config, { env }));
const messaging = stack('messaging', 'messaging', 'platform', 'internal', (id) => new MessagingStack(app, id, config, { env }));
const observability = stack('observability', 'observability', 'platform', 'internal', (id) => new ObservabilityStack(app, id, config, { env }));
const svcData = stack('svc-identidade-familia-data', 'data', 'servico-identidade-familia', 'personal', (id) =>
  new IdentidadeFamiliaDataStack(app, id, config, data.key, { env }),
);
// Operational feature flags (ADR-0013): AWS AppConfig, with the values of `codigo/contratos/flags/flags.json`.
const flags = stack('flags', 'service', 'platform', 'internal', (id) => new FlagsStack(app, id, config, { env }));
const identity = stack('identity', 'identity', 'platform', 'personal', (id) =>
  new IdentityStack(app, id, config, { env, key: data.key, readTable: svcData.readTable, writeTable: svcData.writeTable, timelineTable: svcData.timelineTable, flags }),
);
let managementAccess: ManagementAccess | undefined;
let backofficeWeb: BackofficeWebStack | undefined;
if (config.backoffice) {
  const { backoffice } = config;
  const operators = stack('backoffice-identity', 'identity', 'web-admin-app', 'personal', (id) => new BackofficeIdentityStack(app, id, config, backoffice, { env }));
  const backofficeData = stack('backoffice-data', 'data', 'servico-backoffice', 'personal', (id) =>
    new BackofficeDataStack(app, id, config, data.key, { env, alarms: observability.alarms }),
  );
  const management = stack('backoffice-api', 'service', 'servico-backoffice', 'personal', (id) =>
    new BackofficeStack(app, id, config, backoffice, {
      env,
      key: data.key,
      userPool: operators.userPool,
      webClient: operators.webClient,
      mcpClients: operators.mcpClients,
      controlTable: backofficeData.controlTable,
      auditTable: backofficeData.auditTable,
      exportBucket: backofficeData.exportBucket,
      version,
    }),
  );
  const mcp = stack('mcp-backoffice', 'service', 'mcp-backoffice', 'personal', (id) =>
    new McpBackofficeStack(app, id, config, backoffice, { env, management: management.management, version }),
  );
  const web = stack('backoffice-web', 'edge', 'web-admin-app', 'public', (id) =>
    new BackofficeWebStack(app, id, config, backoffice, { env, domain: new URL(backoffice.origin).hostname, version, ...(config.apexZone ? { apexZone: config.apexZone } : {}) }),
  );
  managementAccess = management.management;
  // Order only, no export: it reads both ids from SSM at deploy.
  new ssm.StringParameter(management, 'ApiIdParameter', { parameterName: backofficeApiParameter(config.name), stringValue: management.api.apiId });
  new ssm.StringParameter(operators, 'WebClientIdParameter', { parameterName: backofficeClientParameter(config.name), stringValue: operators.webClient.userPoolClientId });
  web.addStackDependency(management);
  // Its rules send `/mcp` to a route that has to exist.
  web.addStackDependency(mcp);
  web.addStackDependency(operators);
  backofficeWeb = web;
}
const api = stack('api', 'api', 'platform', 'internal', (id) =>
  new ApiStack(app, id, config, { env, userPool: identity.userPool, clients: Object.values(identity.clients) }),
);
const svcIdentity = stack('svc-identidade-familia', 'service', 'servico-identidade-familia', 'personal', (id) =>
  new IdentidadeFamiliaStack(app, id, config, {
    env,
    key: data.key,
    writeTable: svcData.writeTable,
    readTable: svcData.readTable,
    timelineTable: svcData.timelineTable,
    bus: messaging.bus,
    api: api.api,
    authorizer: api.authorizer,
    version,
    alarms: observability.alarms,
    flags,
    userPool: identity.userPool,
    webAppClient: identity.clients['web-app'],
    managedLoginDomain: identity.domainUrl,
    devices: { android: identity.clients.android, ios: identity.clients.ios, web: identity.clients['web-app'] },
    management: managementAccess && svcData.exports && { ...managementAccess, exports: svcData.exports },
  }),
);
const saudeData = stack('svc-saude-data', 'data', 'servico-saude', 'sensitive-health', (id) =>
  new SaudeDataStack(app, id, config, data.key, { env }),
);
const svcSaude = stack('svc-saude', 'service', 'servico-saude', 'sensitive-health', (id) =>
  new SaudeStack(app, id, config, {
    env,
    key: data.key,
    writeTable: saudeData.writeTable,
    readTable: saudeData.readTable,
    bus: messaging.bus,
    exports: svcData.exports,
    api: api.api,
    authorizer: api.authorizer,
    version,
    alarms: observability.alarms,
    management: managementAccess,
  }),
);

// Waitlist of the landing (ADR-0037): public commands, confirmation email through SES, bounces and complaints.
const waitlistData = stack('svc-lista-de-espera-data', 'data', 'servico-lista-de-espera', 'personal', (id) =>
  new ListaDeEsperaDataStack(app, id, config, data.key, { env }),
);
stack('svc-lista-de-espera', 'service', 'servico-lista-de-espera', 'personal', (id) =>
  new ListaDeEsperaStack(app, id, config, {
    env,
    key: data.key,
    writeTable: waitlistData.writeTable,
    bus: messaging.bus,
    api: api.api,
    version,
    alarms: observability.alarms,
    ...(dns ? { zone: dns.zone } : {}),
  }),
);

// Nutrition service (module 02): food catalog first; health-adjacent data (diary, targets) lands in the same tables.
const svcAlimentacaoData = stack('svc-alimentacao-data', 'data', 'servico-alimentacao', 'personal', (id) =>
  new AlimentacaoDataStack(app, id, config, data.key, { env }),
);
const svcAlimentacao = stack('svc-alimentacao', 'service', 'servico-alimentacao', 'personal', (id) =>
  new AlimentacaoStack(app, id, config, {
    env,
    key: data.key,
    writeTable: svcAlimentacaoData.writeTable,
    readTable: svcAlimentacaoData.readTable,
    brandedTable: svcAlimentacaoData.brandedTable,
    bus: messaging.bus,
    exports: svcData.exports,
    alarms: observability.alarms,
    api: api.api,
    authorizer: api.authorizer,
    version,
    management: managementAccess,
  }),
);
// It reads the bucket of the catalog batches from SSM at deploy.
backofficeWeb?.addStackDependency(svcAlimentacao);

// Tasks and calendar service (module 08), and the notifications service its reminders go through (ADR-0089).
const notificationsData = stack('svc-notificacoes-data', 'data', 'servico-notificacoes', 'personal', (id) =>
  new NotificacoesDataStack(app, id, config, data.key, { env }),
);
const plannerData = stack('svc-tarefas-e-calendario-data', 'data', 'servico-tarefas-e-calendario', 'personal', (id) =>
  new TarefasECalendarioDataStack(app, id, config, data.key, { env }),
);
const planner = stack('svc-tarefas-e-calendario', 'service', 'servico-tarefas-e-calendario', 'personal', (id) =>
  new TarefasECalendarioStack(app, id, config, {
    env,
    key: data.key,
    writeTable: plannerData.writeTable,
    readTable: plannerData.readTable,
    calendarKey: plannerData.calendarKey,
    reminderKey: notificationsData.reminderKey,
    bus: messaging.bus,
    exports: svcData.exports,
    api: api.api,
    authorizer: api.authorizer,
    version,
    alarms: observability.alarms,
  }),
);
const notifications = stack('svc-notificacoes', 'service', 'servico-notificacoes', 'personal', (id) =>
  new NotificacoesStack(app, id, config, {
    env,
    key: data.key,
    writeTable: notificationsData.writeTable,
    reminderKey: notificationsData.reminderKey,
    bus: messaging.bus,
    exports: svcData.exports,
    api: api.api,
    authorizer: api.authorizer,
    version,
    alarms: observability.alarms,
  }),
);

// The planner asks for a reminder only once: whoever listens has to be there first.
planner.addStackDependency(notifications);

// Assistant (module 04), where the environment has it.
const agent = config.assistant
  ? { settings: config.assistant, data: stack('svc-agente-data', 'data', 'api-agente', 'sensitive-health', (id) => new AgenteDataStack(app, id, config, data.key, { env })) }
  : undefined;
const agentStack = agent
  ? stack('svc-agente', 'service', 'api-agente', 'sensitive-health', (id) =>
      new AgenteStack(app, id, config, {
        env,
        key: data.key,
        table: agent.data.table,
        sharedTable: agent.data.sharedTable,
        photos: agent.data.photos,
        userPool: identity.userPool,
        clients: Object.values(identity.clients),
        apiBaseUrl: api.api.apiEndpoint,
        bus: messaging.bus,
        exports: svcData.exports,
        alarms: observability.alarms,
        version,
        settings: agent.settings,
        management: managementAccess,
      }),
    )
  : undefined;
// MCP server of the members (ADR-0084), where the environment has its login. It comes after the services it calls.
const { memberMcp } = config.auth;
const memberMcpStack =
  memberMcp && svcIdentity.memberMcp && agentStack?.mcpControls
    ? stack('mcp-membros', 'service', 'mcp-membros', 'personal', (id) =>
        new McpMembersStack(app, id, config, {
          env,
          memberMcp,
          key: data.key,
          api: api.api,
          userPool: identity.userPool,
          bus: messaging.bus,
          identity: svcIdentity.memberMcp!,
          controls: agentStack.mcpControls!,
          services: [svcIdentity.sides, svcSaude.sides, svcAlimentacao.sides],
          version,
        }),
      )
    : undefined;
// Read at deploy time, like the values below: the preview stack has no cross-stack export of the assistant.
const agentOrigin = (scope: Construct): string =>
  `https://${ssm.StringParameter.valueForStringParameter(scope, agentApiParameter(config.name))}.execute-api.${config.region}.amazonaws.com`;

// GitHub Actions runners (DEC-1652): in a network of their own, with no access to the other stacks.
if (config.ciRunners) {
  const { ciRunners } = config;
  stack('ci-runners', 'service', 'platform', 'internal', (id) => new CiRunnersStack(app, id, config, ciRunners, { env }));
}

// Values the stacks deployed by hand (preview) read at deploy time, so they need no cross-stack export that a
// pipeline deploy without them would try to remove.
new ssm.StringParameter(api, 'ApiIdParameter', { parameterName: `/mfp/${config.name}/api/id`, stringValue: api.api.apiId });
new ssm.StringParameter(identity, 'WebAppClientIdParameter', {
  parameterName: `/mfp/${config.name}/identity/web-app-client-id`,
  stringValue: identity.clients['web-app'].userPoolClientId,
});

// Files and `config.json` of the web apps, shared by the edge and the preview origin.
// API alarms and dashboards read the API id from SSM: deployed after the API stack (dependency, no export).
const monitoring = stack('monitoring', 'observability', 'platform', 'internal', (id) =>
  new MonitoringStack(app, id, config, { env, alarms: observability.alarms }),
);
monitoring.addDependency(api);

// Hidden modules (envs/<env>.ts `webApp.hiddenModules`, ADR-0051) are neither in config.json nor published.
const remotes = launchedWebAppModules(config);
const base = { environment: config.name, apiBaseUrl: '', agentBaseUrl: '' };
// CloudWatch RUM (ADR-0012): the app monitor of each web app; public PutRumEvents (resource policy), no identity pool.
type RumIds = Readonly<Record<RumApp, string>>;
const telemetry = (rum: RumIds, app: RumApp) => ({
  sink: 'rum',
  sampleRate: config.observability.rumSessionSampleRate,
  rum: { applicationId: rum[app], region: config.region },
});
const stackRumIds: RumIds = {
  'landing-page': observability.rumMonitors['landing-page'].attrId,
  'web-app': observability.rumMonitors['web-app'].attrId,
};
const runtimeConfig = (
  auth: { domain: string; clientId: string } = { domain: identity.domainUrl, clientId: identity.clients['web-app'].userPoolClientId },
  rum: RumIds = stackRumIds,
  agentBaseUrl = '',
) => {
  const cognito = {
    mode: 'cognito',
    domain: auth.domain,
    clientId: auth.clientId,
    redirectPath: '/app/auth/callback',
    logoutPath: '/app/',
    scopes: ['openid', 'email', 'profile'],
    identityProvider: 'Google',
    // Token handler of the web-app (PQ-062, DEC-300): the session survives deep links, new tabs and F5.
    tokenHandlerPath: '/api/auth/v1',
  };
  return {
    // The landing calls the real waitlist service (servico-lista-de-espera) and the real QRY-GetInvitePreview of the
    // invite fallback (`/invite/{token}`, ADR-0023). The landing has no session, but its config.json must still pass
    // @mfp/web-config, which refuses `auth.mode: "dev"` in prod (the landing would then drop every flag of the file and
    // run on its defaults).
    landing: { ...base, telemetry: telemetry(rum, 'landing-page'), auth: cognito, remotes: {}, flags: {} },
    webApp: {
      ...base,
      agentBaseUrl,
      telemetry: telemetry(rum, 'web-app'),
      auth: cognito,
      remotes: Object.fromEntries(remotes.map((id) => [id, `/app/remotes/${id}/mf-manifest.json`])),
      flags: {},
    },
  };
};
const flag = (name: string) => app.node.tryGetContext(name) === 'true' || app.node.tryGetContext(name) === true;

// The edge needs the zone delegated by the registrar (certificate by DNS): deployed with `-c edge=true` once it is.
if (flag('edge')) {
  // prod's certificate validation and alias records go in the apex zone of another account: not built yet.
  if (!dns) throw new Error(`The edge of ${config.name} needs its records in the apex zone of mfp-shared (not built yet).`);
  stack('edge', 'edge', 'platform', 'public', (id) =>
    new EdgeStack(app, id, config, { env, zone: dns.zone, api: api.api, remotes, runtimeConfig: runtimeConfig() }),
  );
}

const previewAuth = (scope: Construct) => ({
  domain: `https://${config.domain.cognitoPrefix}.auth.${config.region}.amazoncognito.com`,
  clientId: ssm.StringParameter.valueForStringParameter(scope, `/mfp/${config.name}/identity/web-app-client-id`),
});

const previewRum = (scope: Construct): RumIds => ({
  'landing-page': ssm.StringParameter.valueForStringParameter(scope, rumMonitorParameter(config.name, 'landing-page')),
  // A preview without the web-app reads no parameter that nothing would use.
  'web-app': config.preview?.webApp ? ssm.StringParameter.valueForStringParameter(scope, rumMonitorParameter(config.name, 'web-app')) : '',
});

// Stopgap web origin on Amplify Hosting while CloudFront is blocked (account verification), in the pipeline of both
// environments, with the landing and the web-app: dev on its own zone, prod on the apex (approved 2026-12-13, DEC-166).
if (config.preview && (config.preview.inPipeline || flag('preview'))) {
  const host = new URL(config.domain.origin).hostname;
  const preview = stack('preview', 'edge', 'platform', 'public', (id) =>
    new PreviewStack(app, id, config, {
      env,
      remotes,
      version,
      webApp: config.preview?.webApp ?? false,
      runtimeConfig: (scope) => runtimeConfig(previewAuth(scope), previewRum(scope), agentStack ? agentOrigin(scope) : ''),
      ...(agentStack ? { agentOrigin, photoOrigin: photoOrigin(config, agentStack.account) } : {}),
      // dev serves its own zone from Amplify (approved 2026-12-13); prod's zone is the apex of mfp-shared.
      ...(dns ? { domain: host } : config.apexZone ? { apexDomain: config.apexZone } : {}),
    }),
  );
  // Reads the API id and the client ids from SSM at deploy: after the stacks that write them (order only, no export).
  preview.addStackDependency(api);
  preview.addStackDependency(identity);
  preview.addStackDependency(observability);
  if (agentStack) preview.addStackDependency(agentStack);
  // Its rules send `/mcp` to a route that has to exist.
  if (memberMcpStack) preview.addStackDependency(memberMcpStack);
}

Tags.of(app).add('project', 'myfamilypal');
Tags.of(app).add('env', config.name);
Tags.of(app).add('managed-by', 'cdk');
Tags.of(app).add('repo', 'myfamilypal');
Aspects.of(app).add(new RequiredTags(), { priority: AspectPriority.READONLY });
Aspects.of(app).add(new ObservabilityGuard(), { priority: AspectPriority.READONLY });
Aspects.of(app).add(new NoLocalModeGuard(), { priority: AspectPriority.READONLY });
// cdk-nag (cr01 TRV-012): an unacknowledged finding fails the synth; the accepted ones and why are in lib/nag.ts.
Validations.of(app).addPlugins(new AwsSolutionsChecks(app));
acknowledgeNagFindings(app, config.name);
