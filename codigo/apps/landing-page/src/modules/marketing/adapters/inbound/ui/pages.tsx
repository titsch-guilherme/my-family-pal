import { Card } from '@mfp/ui';
import { DEFAULT_BASE_PATH } from '@mfp/web-navigation';
import { Link } from 'react-router';
import { BRAND, FEATURES, PRINCIPLES, PRIVACY_SECTIONS, TERMS_SECTIONS, type LegalSection } from '../../../domain/content.ts';

/** Fora do router: `/app/` é outro app (web-app), servido pela mesma origem; precisa de navegação completa. */
export const WEB_APP_URL = DEFAULT_BASE_PATH;

export function HomePage() {
  return (
    <>
      <section className="lp-section lp-hero" aria-labelledby="home-title">
        <p className="mfp-text-overline">{BRAND.name}</p>
        <h1 id="home-title" className="mfp-text-display">
          {BRAND.tagline}
        </h1>
        <p className="mfp-text-body lp-lead">{BRAND.value}</p>
        <div className="mfp-cluster">
          <a className="mfp-button mfp-button--primary mfp-button--lg" href={WEB_APP_URL}>
            Entrar
          </a>
          <Link className="mfp-button mfp-button--outline mfp-button--lg" to="/recursos/">
            Conheça os recursos
          </Link>
        </div>
      </section>
      <section className="lp-section" aria-labelledby="home-features">
        <h2 id="home-features" className="mfp-text-title">
          O que a família resolve num lugar só
        </h2>
        <FeatureGrid />
      </section>
    </>
  );
}

function FeatureGrid() {
  return (
    <div className="lp-grid">
      {FEATURES.map((feature) => (
        <Card key={feature.id} variant="outlined" title={feature.title}>
          <p className="mfp-text-body">{feature.summary}</p>
        </Card>
      ))}
    </div>
  );
}

export function FeaturesPage() {
  return (
    <>
      <section className="lp-section" aria-labelledby="features-title">
        <h1 id="features-title" className="mfp-text-display">
          Recursos
        </h1>
        <p className="mfp-text-body lp-lead">Começamos pela fundação (família e assistente) e por dois módulos: alimentação e saúde.</p>
        <FeatureGrid />
      </section>
      <section className="lp-section" aria-labelledby="features-principles">
        <h2 id="features-principles" className="mfp-text-title">
          Princípios
        </h2>
        <ul className="lp-list">
          {PRINCIPLES.map((principle) => (
            <li key={principle} className="mfp-text-body">
              {principle}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function LegalPage({ id, title, sections }: { readonly id: string; readonly title: string; readonly sections: readonly LegalSection[] }) {
  return (
    <section className="lp-section lp-narrow" aria-labelledby={id}>
      <h1 id={id} className="mfp-text-display">
        {title}
      </h1>
      <p className="mfp-text-body mfp-text-secondary">Versão provisória, sem validade jurídica.</p>
      {sections.map((section) => (
        <div key={section.heading} className="mfp-stack">
          <h2 className="mfp-text-title">{section.heading}</h2>
          <p className="mfp-text-body">{section.body}</p>
        </div>
      ))}
    </section>
  );
}

export const PrivacyPage = () => <LegalPage id="privacy-title" title="Política de privacidade" sections={PRIVACY_SECTIONS} />;
export const TermsPage = () => <LegalPage id="terms-title" title="Termos de uso" sections={TERMS_SECTIONS} />;

export function NotFoundPage() {
  return (
    <section className="lp-section lp-narrow" aria-labelledby="nf-title">
      <h1 id="nf-title" className="mfp-text-display">
        Página não encontrada
      </h1>
      <p className="mfp-text-body">O endereço não existe ou foi movido.</p>
      <Link className="mfp-button mfp-button--primary" to="/">
        Ir para o início
      </Link>
    </section>
  );
}
