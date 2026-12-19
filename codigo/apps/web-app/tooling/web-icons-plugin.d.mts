export declare const WEB_MANIFEST: string;
export declare function webManifest(basePath: string): {
  name: string;
  short_name: string;
  start_url: string;
  scope: string;
  background_color: string;
  theme_color: string;
  icons: { src: string; sizes: string; type: string; purpose: string }[];
};
export declare class WebIconsPlugin {
  constructor(options: { basePath: string });
  apply(compiler: unknown): void;
}
