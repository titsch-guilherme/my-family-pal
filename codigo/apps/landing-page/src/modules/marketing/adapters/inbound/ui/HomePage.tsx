// Home page (RF-LND-INICIO-002..010), layout of the approved LandingInicio prototype.

import { Accordion } from '@mfp/ui';
import { useEffect, useState } from 'react';
import { HOME, type FactIcon, type SoonIcon } from '../../../domain/home.ts';
import { CONTACT_EMAIL, PAGE_PATHS } from '../../../domain/site.ts';
import { GetAppCta } from './GetApp.tsx';
import { Icon, type IconName } from './icons.tsx';
import { ComposerSample, MealSample, ProgressSamples, SoonBadge, avatar } from './samples.tsx';
import { useSite } from './site-context.tsx';

const FACT_ICON: Readonly<Record<FactIcon, IconName>> = { lock: 'lock', pulse: 'pulse', user: 'user', 'eye-off': 'eye-off', trash: 'trash' };
const SOON_ICON: Readonly<Record<SoonIcon, IconName>> = { calendar: 'calendar', pill: 'pill', book: 'book', wallet: 'wallet' };

const Points = ({ items }: { readonly items: readonly string[] }) => (
  <ul className="lp-points">
    {items.map((item) => (
      <li key={item}>
        <Icon name="check" size={20} />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export function HomePage() {
  const site = useSite();
  const t = HOME[site.locale];
  const waitlist = site.mode === 'waitlist';
  const features = site.localize(PAGE_PATHS.features);
  const deleteHref = site.localize(PAGE_PATHS['delete-account']);

  return (
    <>
      <section className="lp-hero" aria-labelledby="hero-t">
        <div className="lp-wrap lp-hero__grid">
          <div className="lp-hero__text" id="hero-cta">
            {waitlist ? <span className="mfp-badge mfp-badge--info mfp-badge--lg">{t.hero.waitlistBadge}</span> : null}
            <h1 className="lp-h1" id="hero-t">
              {t.hero.title}
            </h1>
            <p className="lp-lead">{t.hero.lead}</p>
            <GetAppCta placement="hero" showNote />
          </div>
          <div className="lp-cabinet" role="img" aria-label={t.hero.artLabel}>
            <div className="lp-cabinet__door lp-cabinet__door--salvia">
              <span className="lp-cabinet__handle" />
            </div>
            <div className="lp-cabinet__door lp-cabinet__door--abeto">
              <span className="lp-cabinet__handle" />
            </div>
            <div className="lp-cabinet__counter" />
            <span className="lp-cabinet__ball" />
            <MealSample time={t.meal.time} name={t.meal.name} kcal={t.meal.kcal} macros={[28, 42, 30]} servings={t.meal.servings} />
          </div>
        </div>
      </section>

      <section className="lp-section" id="how-it-works" aria-labelledby="steps-t" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <h2 className="lp-h2" id="steps-t">
            {t.steps.title}
          </h2>
          <ol className="lp-steps__list">
            {t.steps.items.map(([title, body], index) => (
              <li key={title} className="lp-step">
                <span className="lp-step__num" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3 className="lp-h3">{title}</h3>
                  <p className="lp-body">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="lp-section" id="modules" aria-labelledby="mod-t" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <div className="lp-sechead">
            <h2 className="lp-h2" id="mod-t">
              {t.modules.title}
            </h2>
            <p className="lp-lead">{t.modules.lead}</p>
          </div>
          <div className="lp-modules">
            <article className="lp-module lp-module--alimentacao" aria-labelledby="m-food">
              <span className="lp-module__icon">
                <Icon name="leaf" />
              </span>
              <h3 className="lp-h3" id="m-food">
                {t.modules.food.title}
              </h3>
              <p className="lp-body">{t.modules.food.body}</p>
              <Points items={t.modules.food.points} />
              <a className="mfp-link lp-more" href={`${features}#nutrition`}>
                {t.modules.food.more}
              </a>
              <div className="lp-module__sample" aria-hidden="true">
                <ul className="mfp-list mfp-list--divided lp-week">
                  {t.modules.food.week.map(([when, name, tag]) => (
                    <li key={when}>
                      <div className="mfp-list-item mfp-list-item--compact">
                        <span className="mfp-list-item__content">
                          <span className="mfp-list-item__overline">{when}</span>
                          <span className="mfp-list-item__title">{name}</span>
                        </span>
                        {tag ? (
                          <span className="mfp-list-item__trailing">
                            <span className="mfp-badge mfp-badge--module-alimentacao">{tag}</span>
                          </span>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
            <article className="lp-module lp-module--saude" aria-labelledby="m-health">
              <span className="lp-module__icon">
                <Icon name="heart" />
              </span>
              <h3 className="lp-h3" id="m-health">
                {t.modules.health.title}
              </h3>
              <p className="lp-body">{t.modules.health.body}</p>
              <Points items={t.modules.health.points} />
              <a className="mfp-link lp-more" href={`${features}#health-and-fitness`}>
                {t.modules.health.more}
              </a>
              <div className="lp-module__sample" aria-hidden="true">
                <ProgressSamples bars={t.modules.health.bars} />
              </div>
            </article>
            <article className="lp-module lp-module--assistente" aria-labelledby="m-ai">
              <span className="lp-module__icon">
                <Icon name="spark" />
              </span>
              <h3 className="lp-h3" id="m-ai">
                {t.modules.assistant.title} <SoonBadge label={t.assistantSoon} />
              </h3>
              <p className="lp-body">{t.modules.assistant.body}</p>
              <Points items={t.modules.assistant.points} />
              <a className="mfp-link lp-more" href={`${features}#assistant`}>
                {t.modules.assistant.more}
              </a>
              <div className="lp-module__sample" aria-hidden="true">
                <ComposerSample chips={t.modules.assistant.chips} placeholder={t.modules.assistant.placeholder} />
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="lp-section" id="assistant" aria-labelledby="ai-t" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <div className="lp-ai__band">
            <div className="lp-ai__text">
              <h2 className="lp-h2" id="ai-t">
                {t.assistant.title} <SoonBadge label={t.assistantSoon} />
              </h2>
              <p className="lp-ai__lead">{t.assistant.lead}</p>
              <Points items={t.assistant.points} />
            </div>
            <figure className="lp-ai__chat">
              <figcaption>{t.assistant.caption}</figcaption>
              <div className="mfp-chat">
                <div className="mfp-chat-bubble mfp-chat-bubble--user">
                  <p>{t.assistant.user}</p>
                </div>
                <div className="mfp-chat-bubble mfp-chat-bubble--assistant">
                  <p>{t.assistant.reply}</p>
                  <div className="mfp-chat-result">
                    <span className="mfp-chat-result__icon">
                      <Icon name="calendar" size={20} />
                    </span>
                    <span className="mfp-chat-result__content">
                      <span className="mfp-chat-result__title">{t.assistant.resultTitle}</span>
                      <span className="mfp-chat-result__meta">{t.assistant.resultMeta}</span>
                    </span>
                  </div>
                </div>
                <section className="mfp-confirm-card" aria-labelledby="cc-t">
                  <p className="mfp-confirm-card__header">
                    <Icon name="shield" size={18} />
                    {t.assistant.confirmHeader}
                  </p>
                  <h3 className="mfp-confirm-card__title" id="cc-t">
                    {t.assistant.confirmTitle}
                  </h3>
                  <dl className="mfp-confirm-card__details">
                    {t.assistant.confirmDetails.map(([label, value]) => (
                      <div key={label} style={{ display: 'contents' }}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mfp-confirm-card__actor">
                    <span className={avatar(1)} aria-hidden="true">
                      G
                    </span>
                    <span>{t.assistant.confirmActor}</span>
                  </div>
                  {/* Picture of the app: not interactive here (RF-LND-INICIO-006 C03). */}
                  <div className="mfp-confirm-card__actions" aria-hidden="true">
                    <span className="mfp-button mfp-button--primary">{t.assistant.confirmOk}</span>
                    <span className="mfp-button mfp-button--outline">{t.assistant.confirmNo}</span>
                  </div>
                </section>
              </div>
            </figure>
          </div>
        </div>
      </section>

      <section className="lp-section" id="privacy" aria-labelledby="priv-t" style={{ paddingTop: 0 }}>
        <div className="lp-wrap lp-split">
          <div className="lp-split__intro">
            <h2 className="lp-h2" id="priv-t">
              {t.privacy.title}
            </h2>
            <p className="lp-lead">{t.privacy.lead}</p>
            <div className="mfp-card lp-minor">
              <div className="mfp-list-item">
                <span className="mfp-list-item__leading">
                  <span className={avatar(4)} aria-hidden="true">
                    L
                  </span>
                </span>
                <span className="mfp-list-item__content">
                  <span className="mfp-list-item__title">Lia</span>
                  <span className="mfp-list-item__meta">{t.privacy.minorMeta}</span>
                </span>
                <span className="mfp-list-item__trailing">
                  <span className="mfp-badge mfp-badge--info">{t.privacy.minorBadge}</span>
                </span>
              </div>
              <p className="mfp-text-body-sm mfp-text-secondary">{t.privacy.minorNote}</p>
            </div>
            <a className="mfp-link" href={`${site.localize(PAGE_PATHS.privacy)}#dependents`}>
              {t.privacy.policyLink}
            </a>
          </div>
          <ul className="lp-facts">
            {t.privacy.facts.map((fact) => (
              <li key={fact.title} className="lp-fact">
                <span className="lp-fact__icon">
                  <Icon name={FACT_ICON[fact.icon]} size={20} />
                </span>
                <div>
                  <h3 className="mfp-text-title">{fact.title}</h3>
                  <p className="lp-body">{fact.body}</p>
                  {fact.deleteLink ? (
                    <a className="mfp-link mfp-text-body-sm" href={deleteHref}>
                      {fact.deleteLink}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lp-section lp-soon" aria-labelledby="soon-t">
        <div className="lp-wrap">
          <div className="lp-sechead">
            <h2 className="lp-h2" id="soon-t">
              {t.soon.title}
            </h2>
            <p className="lp-lead">{t.soon.lead}</p>
          </div>
          <ul className="lp-soon__list">
            {t.soon.items.map((item) => (
              <li key={item.title} className="lp-soon__item">
                <Icon name={SOON_ICON[item.icon]} size={28} />
                <h3 className="mfp-text-title">{item.title}</h3>
                <p className="lp-body">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lp-section" id="faq" aria-labelledby="faq-t">
        <div className="lp-wrap lp-faq">
          <div className="lp-faq__intro">
            <h2 className="lp-h2" id="faq-t">
              {t.faq.title}
            </h2>
            <p className="lp-body">
              {t.faq.side}{' '}
              <a className="mfp-link" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </div>
          <Accordion
            items={t.faq.items.map((item) => ({
              id: item.id,
              summary: item.q,
              content: (
                <>
                  <p>{waitlist ? item.a : (item.launchA ?? item.a)}</p>
                  {item.deleteLink ? (
                    <p>
                      <a className="mfp-link" href={deleteHref}>
                        {item.deleteLink}
                      </a>
                    </p>
                  ) : null}
                </>
              ),
            }))}
          />
        </div>
      </section>

      <section className="lp-section lp-final" id={waitlist ? 'waitlist' : 'get-the-app'} aria-labelledby="final-t" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <div className="lp-final__inner">
            <span className="lp-final__dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <h2 className="lp-h2" id="final-t">
              {waitlist ? t.final.waitlistTitle : t.final.launchTitle}
            </h2>
            <p className="lp-lead">{waitlist ? t.final.waitlistLead : t.final.launchLead}</p>
            <GetAppCta placement="final" />
          </div>
        </div>
      </section>
      {waitlist ? <WaitlistDock label={t.hero.notifyMe} /> : null}
    </>
  );
}

/**
 * ActionDock on phones in waitlist mode (rule 11): "Notify me" leads to the final sign-up. Hidden while the hero
 * or the final sign-up is on screen, so the button never repeats the one next to the field. CSS hides it from 600 px.
 */
function WaitlistDock({ label }: { readonly label: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const targets = ['hero-cta', 'waitlist'].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    if (typeof IntersectionObserver === 'undefined' || targets.length === 0) return undefined;
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setVisible(onScreen.size === 0);
    });
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="lp-wl-dock-wrap" hidden={!visible}>
      <div className="mfp-action-dock lp-wl-dock">
        <a className="mfp-button mfp-button--primary mfp-button--lg" href="#waitlist" style={{ width: '100%' }}>
          {label}
        </a>
      </div>
    </div>
  );
}
