// Config de webpack única do web-app (shell e remotes). Cada pacote tem um webpack.config.js de 3 linhas
// que chama createShellConfig/createRemoteConfig.
//
// As dependências de build (webpack, plugins, loaders) são declaradas em cada pacote consumidor e
// resolvidas a partir dele (createRequire), porque esta pasta não é um pacote do workspace.

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import {
  DEV_PORT_OFFSET,
  BASE_PATH,
  EXPOSED_MODULE,
  REMOTE_DEV_PORTS,
  SHARED_SINGLETONS,
  SHELL_DEV_PORT,
  containerName,
  remoteBasePath,
} from './web-app.mjs';
import { WebIconsPlugin, WEB_MANIFEST } from './web-icons-plugin.mjs';
import { LicensesPlugin } from './licenses-plugin.mjs';

const TOOLING_DIR = import.meta.dirname;
/** config.json de dev servido em /app/config.json pelo shell e pelos remotes standalone. */
const DEV_PUBLIC_DIR = path.resolve(TOOLING_DIR, '../shell/public');
const HTML_TEMPLATE = path.join(TOOLING_DIR, 'index.html');
/** Official favicon, light and dark in the same file (ADR-0080). */
const FAVICON = path.resolve(TOOLING_DIR, '../../../../05-design/marca/logotipo/favicon.svg');

/** Bundled fonts and icons of @mfp/ui, added to the shell's license list (ADR-0068 item 2). */
const BUNDLED_ASSETS = path.resolve(TOOLING_DIR, '../../../pacotes/ui-web/src/licenses/bundled-assets.json');

/**
 * Version and build of the published web-app (RN-IDF-SOBRE-002): the shell's package version and the CI build number
 * (`MFP_BUILD_NUMBER`), else the short commit. Every build defines it; About the app shows the shell's.
 */
function webAppBuild() {
  const version = JSON.parse(readFileSync(path.resolve(TOOLING_DIR, '../shell/package.json'), 'utf8')).version;
  let build = globalThis.process?.env?.MFP_BUILD_NUMBER ?? '';
  if (!build) {
    try {
      build = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: TOOLING_DIR, encoding: 'utf8' }).trim();
    } catch {
      build = 'local';
    }
  }
  return { version, build };
}

function toolsFor(dir) {
  const require = createRequire(path.join(dir, 'package.json'));
  return {
    resolve: (id) => require.resolve(id),
    webpack: require('webpack'),
    HtmlWebpackPlugin: require('html-webpack-plugin'),
    ModuleFederationPlugin: require('@module-federation/enhanced/webpack').ModuleFederationPlugin,
    pkg: JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')),
    DefinePlugin: require('webpack').DefinePlugin,
  };
}

/** Pacotes a compartilhar: só os que o consumidor declara (evita resolver o que ele não usa). */
export function sharedConfig(pkg) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const shared = {};
  for (const request of SHARED_SINGLETONS) {
    const root = request.startsWith('@') ? request.split('/').slice(0, 2).join('/') : request.split('/')[0];
    const version = deps[root];
    if (!version) continue;
    shared[request] = {
      singleton: true,
      // Pacotes do workspace (workspace:*) não têm versão publicada: compatibilidade é garantida
      // pela política de versões do web-app (ver README: versionamento shell × remotes).
      requiredVersion: version.startsWith('workspace:') ? false : `^${version}`,
      strictVersion: false,
    };
  }
  return shared;
}

/**
 * Local-only code (ADR-0067): every `*.local.ts(x)` module has a `*.release.ts(x)` twin with the same exports and no
 * simulated code. The dev server (`webpack serve --mode development`, pnpm local:up) and the tests use the `.local`
 * file; the production build, the only one that is published (dev and prod), swaps every import for the release twin,
 * so fakes, personas and fictitious data stay out of the bundle. `verificar-sem-mock` checks the dist afterwards.
 */
export const LOCAL_ONLY_REQUEST = /\.local(\.tsx?)?$/;

export function releasePlugins(tools, dev) {
  if (dev) return [];
  return [
    new tools.webpack.NormalModuleReplacementPlugin(LOCAL_ONLY_REQUEST, (resource) => {
      resource.request = resource.request.replace(/\.local(\.tsx?)?$/, (_m, ext) => `.release${ext ?? ''}`);
    }),
  ];
}

function baseConfig({ dir, mode, tools, uniqueName, publicPath }) {
  const dev = mode !== 'production';
  return {
    mode: dev ? 'development' : 'production',
    context: dir,
    devtool: dev ? 'eval-cheap-module-source-map' : 'hidden-source-map',
    resolve: { extensions: ['.ts', '.tsx', '.js', '.mjs', '.json'] },
    module: {
      rules: [
        {
          test: /\.[cm]?tsx?$/,
          exclude: /node_modules/,
          use: {
            loader: tools.resolve('swc-loader'),
            options: {
              jsc: {
                parser: { syntax: 'typescript', tsx: true },
                transform: { react: { runtime: 'automatic', development: dev } },
                target: 'es2022',
              },
              module: { type: 'es6' },
            },
          },
        },
        { test: /\.css$/, use: [tools.resolve('style-loader'), tools.resolve('css-loader')] },
        // Brand fonts imported by @mfp/ui (ADR-0029).
        { test: /\.(woff2?|ttf)$/, type: 'asset/resource' },
      ],
    },
    output: {
      path: path.join(dir, 'dist'),
      publicPath,
      uniqueName,
      filename: dev ? '[name].js' : 'assets/[name].[contenthash:10].js',
      chunkFilename: dev ? '[name].js' : 'assets/[name].[contenthash:10].js',
      assetModuleFilename: 'assets/[name].[contenthash:10][ext]',
      clean: true,
    },
    performance: dev ? false : { hints: 'warning', maxEntrypointSize: 600_000, maxAssetSize: 600_000 },
    stats: 'errors-warnings',
    infrastructureLogging: { level: 'warn' },
  };
}

/** Shell (host): publicPath /app/, sem remotes fixos — registrados em runtime a partir do config.json. */
export function createShellConfig({ dir, mode }) {
  const tools = toolsFor(dir);
  const config = baseConfig({ dir, mode, tools, uniqueName: 'mfp_shell', publicPath: BASE_PATH });
  return {
    ...config,
    entry: { main: './src/index.ts' },
    plugins: [
      new tools.ModuleFederationPlugin({
        name: 'mfp_shell',
        remotes: {},
        shared: sharedConfig(tools.pkg),
        manifest: false,
        dts: false,
        // Disponibiliza o runtime do MF para os remotes (que não o embutem em produção).
        experiments: { provideExternalRuntime: true },
      }),
      new tools.HtmlWebpackPlugin({
        template: HTML_TEMPLATE,
        title: 'My Family Pal',
        favicon: FAVICON,
        webIcons: { appleTouchIcon: `${BASE_PATH}apple-touch-icon.png`, manifest: `${BASE_PATH}${WEB_MANIFEST}` },
      }),
      new WebIconsPlugin({ basePath: BASE_PATH }),
      new tools.DefinePlugin({ __MFP_WEB_APP_BUILD__: JSON.stringify(webAppBuild()) }),
      new LicensesPlugin({ bundledAssetsFile: BUNDLED_ASSETS }),
      ...releasePlugins(tools, mode !== 'production'),
    ],
    devServer: {
      port: SHELL_DEV_PORT,
      hot: false,
      liveReload: true,
      devMiddleware: { publicPath: BASE_PATH },
      static: [{ directory: DEV_PUBLIC_DIR, publicPath: BASE_PATH, watch: true }],
      // With MFP_WEB_PORT_OFFSET the remote URLs of config.json follow the moved ports.
      setupMiddlewares: (middlewares) => [
        {
          name: 'config-port-offset',
          path: `${BASE_PATH}config.json`,
          middleware: (_req, res, next) => {
            if (!DEV_PORT_OFFSET) return next();
            const cfg = JSON.parse(readFileSync(path.join(DEV_PUBLIC_DIR, 'config.json'), 'utf8'));
            cfg.remotes = Object.fromEntries(
              Object.entries(cfg.remotes ?? {}).map(([id, url]) => [id, String(url).replace(/localhost:(\d+)/, (_m, p) => `localhost:${Number(p) + DEV_PORT_OFFSET}`)]),
            );
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(cfg));
          },
        },
        ...middlewares,
      ],
      historyApiFallback: { index: `${BASE_PATH}index.html` },
      client: { overlay: { warnings: false } },
    },
  };
}

/**
 * Remote: expõe só `./Module` e gera remoteEntry.js + mf-manifest.json em /app/remotes/<id>/.
 * Em development também gera uma página standalone (src/index.ts) servida em http://localhost:<porta>/app/.
 */
export function createRemoteConfig({ dir, id, mode }) {
  const port = REMOTE_DEV_PORTS[id];
  if (!port) throw new Error(`Remote desconhecido: ${id} (cadastre em tooling/web-app.mjs)`);
  const dev = mode !== 'production';
  const base = remoteBasePath(id);
  const tools = toolsFor(dir);
  // Em dev o shell roda em outra porta: o publicPath precisa ser absoluto para os chunks virem do remote.
  const publicPath = dev ? `http://localhost:${port}${base}` : base;
  const config = baseConfig({ dir, mode, tools, uniqueName: containerName(id), publicPath });
  return {
    ...config,
    entry: dev ? { main: './src/index.ts' } : {},
    plugins: [
      new tools.ModuleFederationPlugin({
        name: containerName(id),
        filename: 'remoteEntry.js',
        exposes: { [EXPOSED_MODULE]: './src/module.tsx' },
        shared: sharedConfig(tools.pkg),
        manifest: true,
        dts: false,
        // Em produção o remote usa o runtime do MF fornecido pelo shell (remoteEntry menor).
        // Em dev ele embute o runtime para também rodar standalone.
        ...(dev ? {} : { experiments: { externalRuntime: true } }),
      }),
      ...(dev ? [new tools.HtmlWebpackPlugin({ template: HTML_TEMPLATE, title: `My Family Pal — ${id} (standalone)`, chunks: ['main'] })] : []),
      new tools.DefinePlugin({ __MFP_WEB_APP_BUILD__: JSON.stringify(webAppBuild()) }),
      new LicensesPlugin(),
      ...releasePlugins(tools, dev),
    ],
    devServer: {
      port,
      hot: false,
      liveReload: true,
      // O shell (outra porta) busca mf-manifest.json e chunks deste servidor.
      allowedOrigins: [`http://localhost:${SHELL_DEV_PORT}`],
      devMiddleware: { publicPath: base },
      static: [{ directory: DEV_PUBLIC_DIR, publicPath: BASE_PATH, watch: false }],
      historyApiFallback: { index: `${base}index.html` },
      client: { overlay: { warnings: false } },
    },
  };
}
