// Features page (RF-LND-RECURSOS-001..006), layout of the approved LandingRecursos prototype.

import type { ReactNode } from 'react';
import { FEATURES, type Item } from '../../../domain/features.ts';
import { FEATURE_ANCHORS } from '../../../domain/site.ts';
import { GetAppCta } from './GetApp.tsx';
import { Icon, type IconName } from './icons.tsx';
import { MealSample, ProgressSamples, SoonBadge, avatar } from './samples.tsx';
import { useSite } from './site-context.tsx';

const Items = ({ items }: { readonly items: readonly Item[] }) => (
  <dl className="lp-dl">
    {items.map(([term, description]) => (
      <div key={term}>
        <dt>{term}</dt>
        <dd>{description}</dd>
      </div>
    ))}
  </dl>
);

interface FeatureSectionProps {
  readonly id: string;
  readonly tone: 'alimentacao' | 'saude' | 'assistente' | 'familia';
  readonly icon: IconName;
  readonly title: string;
  readonly lead: string;
  readonly items: readonly Item[];
  readonly sample: ReactNode;
  /** "Coming soon" beside the title. */
  readonly soon?: string;
  /** The sample is content to read (the assistant's examples), not a picture of the app. */
  readonly sampleIsContent?: boolean;
}

const FeatureSection = ({ id, tone, icon, title, lead, items, sample, soon, sampleIsContent }: FeatureSectionProps) => (
  <section className={`lp-feature lp-feature--${tone}`} id={id} aria-labelledby={`h-${id}`}>
    <div className="lp-feature__text">
      <span className="lp-feature__icon">
        <Icon name={icon} />
      </span>
      <h2 className="lp-h2" id={`h-${id}`}>
        {title}
        {soon ? (
          <>
            {' '}
            <SoonBadge label={soon} />
          </>
        ) : null}
      </h2>
      <p className="lp-lead">{lead}</p>
      <Items items={items} />
    </div>
    <div className="lp-feature__sample" aria-hidden={sampleIsContent ? undefined : true}>
      {sample}
    </div>
  </section>
);

export function FeaturesPage() {
  const site = useSite();
  const t = FEATURES[site.locale];
  return (
    <>
      <section className="lp-phero" aria-labelledby="pg-t">
        <div className="lp-wrap lp-phero__inner">
          <h1 className="lp-h1 lp-h1--page" id="pg-t">
            {t.title}
          </h1>
          <p className="lp-lead">{t.lead}</p>
          <nav aria-label={t.tocLabel}>
            <ul className="lp-toc-inline">
              {FEATURE_ANCHORS.map((anchor) => (
                <li key={anchor}>
                  <a className="mfp-chip" href={`#${anchor}`}>
                    {t.toc[anchor]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
      <div className="lp-wrap">
        <FeatureSection
          id="nutrition"
          tone="alimentacao"
          icon="leaf"
          title={t.food.title}
          lead={t.food.lead}
          items={t.food.items}
          sample={<MealSample time={t.food.sample.time} name={t.food.sample.name} kcal={t.food.sample.kcal} macros={[34, 38, 28]} legend={t.food.sample.legend} servings={t.food.sample.servings} />}
        />
        <FeatureSection id="health-and-fitness" tone="saude" icon="heart" title={t.health.title} lead={t.health.lead} items={t.health.items} sample={<ProgressSamples bars={t.health.sample} />} />
        <FeatureSection
          id="assistant"
          tone="assistente"
          icon="spark"
          title={t.assistant.title}
          lead={t.assistant.lead}
          items={t.assistant.items}
          soon={t.assistantSoon}
          sampleIsContent
          sample={
            <>
              <h3 className="mfp-text-title lp-examples__title" id="h-assistant-examples">
                {t.assistant.examplesTitle}
              </h3>
              <ul className="mfp-chat lp-examples" aria-labelledby="h-assistant-examples">
                {t.assistant.examples.map(([ask, result]) => (
                  <li key={ask}>
                    <div className="mfp-chat-bubble mfp-chat-bubble--user">
                      <p>{ask}</p>
                    </div>
                    <div className="mfp-chat-bubble mfp-chat-bubble--assistant">
                      <p>{result}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          }
        />
        <FeatureSection
          id="family"
          tone="familia"
          icon="users"
          title={t.family.title}
          lead={t.family.lead}
          items={t.family.items}
          sample={
            <ul className="mfp-list mfp-list--divided">
              {t.family.members.map(([initial, tone, name, meta, badge, status]) => (
                <li key={name}>
                  <div className="mfp-list-item">
                    <span className="mfp-list-item__leading">
                      <span className={avatar(tone)}>{initial}</span>
                    </span>
                    <span className="mfp-list-item__content">
                      <span className="mfp-list-item__title">{name}</span>
                      <span className="mfp-list-item__meta">{meta}</span>
                    </span>
                    <span className="mfp-list-item__trailing">
                      <span className={`mfp-badge mfp-badge--${badge}`}>{status}</span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          }
        />
        <section className="lp-feature" id={site.mode === 'waitlist' ? 'waitlist' : 'get-the-app'} aria-labelledby="h-plat" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <div className="lp-feature__text">
            <h2 className="lp-h2" id="h-plat">
              {t.platforms.title}
            </h2>
            <ul className="lp-platforms">
              {t.platforms.items.map(([term, description]) => (
                <li key={term}>
                  <h3 className="mfp-text-title">{term}</h3>
                  <p className="lp-body" style={{ marginTop: 4 }}>
                    {description}
                  </p>
                </li>
              ))}
            </ul>
            <GetAppCta placement="final" />
          </div>
        </section>
      </div>
    </>
  );
}
