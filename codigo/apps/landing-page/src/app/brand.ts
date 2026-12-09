// Official logo files (RN-LND-INICIO-006): used from 05-design/marca/logotipo as they are, never redrawn.
import logoDark from '../../../../../05-design/marca/logotipo/logotipo-horizontal-escuro.svg';
import logoLight from '../../../../../05-design/marca/logotipo/logotipo-horizontal.svg';
import type { BrandLogos } from '../modules/marketing/index.ts';

/** The footer sits on the dark brand band in both themes, so it always uses the light-on-dark logo. */
export const BRAND_LOGOS: BrandLogos = { light: logoLight, dark: logoDark, onBrand: logoDark };
