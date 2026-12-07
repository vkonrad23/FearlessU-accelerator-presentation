'use client';

import Image from 'next/image';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Brain,
  Check,
  Compass,
  Eye,
  Heart,
  HeartHandshake,
  LockKeyhole,
  MessageCircle,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { founder } from '@/data/businessContent';
import { founderContact } from '@/data/partnerContent';
import { useLanguage } from '@/i18n/LanguageProvider';
import { publicAssetPath } from '@/lib/public-asset-path';
import { HeroProductPreview } from './journey/HeroProductPreview';
import styles from './InvestorDeck.module.css';

const slideIds = Array.from({ length: 12 }, (_, index) => `slide-${String(index + 1).padStart(2, '0')}`);

const process = [
  { icon: Compass, label: 'Understand', description: 'Name a goal in everyday language.' },
  { icon: Eye, label: 'Track', description: 'Check in with your own sense of difficulty.' },
  { icon: Brain, label: 'Reflect', description: 'Notice the thought and what matters to you.' },
  { icon: Sparkles, label: 'Practice', description: 'Choose one small, optional action.' },
  { icon: TrendingUp, label: 'Improve', description: 'Learn from the experience, at your pace.' },
];

const slideLabels = [
  'Opening',
  'The problem',
  'The opportunity',
  'Our solution',
  'Product experience',
  'How it works',
  'Technology',
  'Differentiation',
  'Business model',
  'Vision',
  'Founder',
  'Closing',
];

function SlideHeading({ number, eyebrow, title, lead }: {
  number: string;
  eyebrow: string;
  title: ReactNode;
  lead?: string;
}) {
  const { t } = useLanguage();
  return (
    <header className={styles.slideHeading}>
      <p className={styles.eyebrow}><span>{number}</span>{t(eyebrow)}</p>
      <h2>{title}</h2>
      {lead && <p className={styles.lead}>{t(lead)}</p>}
    </header>
  );
}

export function InvestorDeck() {
  const { locale, setLocale, t } = useLanguage();
  const [active, setActive] = useState(0);
  const slides = useRef<Array<HTMLElement | null>>([]);
  const scrollArea = useRef<HTMLElement>(null);

  const goTo = (index: number) => {
    const target = Math.min(slideIds.length - 1, Math.max(0, index));
    slides.current[target]?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
    setActive(target);
  };

  useEffect(() => {
    const root = scrollArea.current;
    if (!root) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const index = slideIds.indexOf(entry.target.id);
          if (index >= 0) setActive(index);
        }
      }
    }, { root, threshold: 0.55 });

    slides.current.forEach((slide) => { if (slide) observer.observe(slide); });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, select, textarea, [contenteditable="true"], video, audio')) return;

      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(event.key)) {
        event.preventDefault();
        goTo(active + 1);
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) {
        event.preventDefault();
        goTo(active - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(slideIds.length - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);

  const slide = (index: number, content: ReactNode, extraClass?: string) => (
    <section
      id={slideIds[index]}
      key={slideIds[index]}
      ref={(element) => { slides.current[index] = element; }}
      className={`${styles.slide} ${extraClass ?? ''}`}
      aria-label={`${String(index + 1).padStart(2, '0')} / 12 · ${t(slideLabels[index])}`}
    >
      {content}
    </section>
  );

  return (
    <div className={styles.deck}>
      <header className={styles.topbar}>
        <a className={styles.wordmark} href="#slide-01" onClick={(event) => { event.preventDefault(); goTo(0); }}>
          <span className={styles.mark} aria-hidden="true"><span /><span /><span /></span>
          FEARLESS<span>U</span>
        </a>
        <div className={styles.topbarRight}>
          <span className={styles.deckLabel}>{t('INVESTOR PRESENTATION')}</span>
          <a className={styles.mediaLink} href={publicAssetPath('/videos/')}>
            <Play size={13} aria-hidden="true" />{t('Videos & demos')}
          </a>
          <div className={styles.languageToggle} role="group" aria-label={t('Choose language')}>
            <button type="button" lang="en" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>EN</button>
            <span aria-hidden="true">/</span>
            <button type="button" lang="uk" aria-pressed={locale === 'uk'} onClick={() => setLocale('uk')}>УКР</button>
          </div>
        </div>
      </header>
      <div className={styles.progressTrack} aria-hidden="true"><span style={{ transform: `scaleX(${(active + 1) / slideIds.length})` }} /></div>

      <main id="deck-slides" className={styles.slides} ref={scrollArea} tabIndex={-1}>
        {slide(0, <>
          <div className={styles.coverImage} aria-hidden="true">
            <Image src={publicAssetPath('/fearlessu-adventure.webp')} alt="" fill priority sizes="100vw" />
          </div>
          <div className={styles.coverShade} aria-hidden="true" />
          <div className={`${styles.frame} ${styles.coverFrame}`}>
            <div className={styles.coverCopy}>
              <p className={styles.eyebrow}><span>01</span>{t('A HUMAN-CENTERED AI VISION')}</p>
              <h1>FEARLESS<span>U</span></h1>
              <p className={styles.tagline}>{t('Life Beyond Fear. Life Beyond Limits.')}</p>
              <p className={styles.coverDescription}>{t('A more thoughtful way to turn fear into a next step.')}</p>
              <button className={styles.primaryButton} type="button" onClick={() => goTo(1)}>
                {t('Discover the opportunity')} <ArrowDown size={16} aria-hidden="true" />
              </button>
            </div>
            <p className={styles.coverNote}>{t('EARLY-STAGE CONCEPT')} <span>·</span> {t('EDUCATIONAL PROTOTYPE')}</p>
          </div>
        </>, styles.cover)}

        {slide(1, <div className={styles.frame}>
          <SlideHeading number="02" eyebrow="THE HUMAN PROBLEM" title={<>{t('Knowing what matters')}<br /><em>{t('doesn’t make it easy.')}</em></>} lead="For many people, anxiety and avoidance can turn everyday moments into difficult decisions." />
          <div className={styles.problemGrid}>
            {[
              { icon: Target, title: 'Avoidance brings short relief.', text: 'A hard conversation, new setting, or speaking up can feel easier to put off.' },
              { icon: MessageCircle, title: 'Generic advice misses context.', text: 'A broad tip may not fit the person, the moment, or the step they are ready to try.' },
              { icon: Heart, title: 'Support has to meet real life.', text: 'People need a manageable bridge between understanding a pattern and practicing differently.' },
            ].map((item, index) => {
              const Icon = item.icon;
              return <article className={styles.problemCard} key={item.title}>
                <span className={styles.cardIndex}>0{index + 1}</span><Icon size={20} aria-hidden="true" />
                <h3>{t(item.title)}</h3><p>{t(item.text)}</p>
              </article>;
            })}
          </div>
          <p className={styles.evidenceNote}><span className={styles.statusDot} />{t('A problem hypothesis to validate with people—not a market-size or clinical-outcome claim.')}</p>
        </div>)}

        {slide(2, <div className={styles.frame}>
          <SlideHeading number="03" eyebrow="THE OPPORTUNITY" title={<>{t('Make the next step')}<br /><em>{t('more accessible.')}</em></>} lead="Technology can help bridge reflection and everyday practice—when it is structured, personal, and designed around human care." />
          <div className={styles.opportunityLayout}>
            <div className={styles.opportunityVisual} aria-hidden="true">
              <span className={`${styles.orbit} ${styles.orbitOne}`} /><span className={`${styles.orbit} ${styles.orbitTwo}`} /><span className={`${styles.orbit} ${styles.orbitThree}`} />
              <span className={styles.orbitCore}><Sparkles size={26} /></span>
              <span className={`${styles.orbitLabel} ${styles.labelTop}`}>{t('EVIDENCE-INFORMED')}</span>
              <span className={`${styles.orbitLabel} ${styles.labelLeft}`}>{t('PERSONAL')}</span>
              <span className={`${styles.orbitLabel} ${styles.labelRight}`}>{t('HUMAN-LED')}</span>
            </div>
            <div className={styles.opportunityCopy}>
              <p className={styles.opportunityStatement}>{t('A more accessible bridge between insight and a small, self-directed next step—designed to complement professional care, never replace it.')}</p>
              <div className={styles.hypothesis}><span>{t('INITIAL BEACHHEAD HYPOTHESIS')}</span><strong>{t('Adult students · everyday speaking confidence')}</strong><small>{t('Audience need, buyer demand, and willingness to pay remain unvalidated.')}</small></div>
            </div>
          </div>
        </div>)}

        {slide(3, <div className={styles.frame}>
          <SlideHeading number="04" eyebrow="OUR SOLUTION" title={<>{t('Not another AI chatbot.')}<br /><em>{t('A structured CBT platform.')}</em></>} lead="FearlessU’s product vision pairs personalized support with a visible, evidence-informed practice journey." />
          <div className={styles.solutionGrid}>
            {[
              ['01', 'Start with your goal', 'Context before advice.'],
              ['02', 'Reframe with guidance', 'Structured reflection, not an open-ended chat.'],
              ['03', 'Practice at your pace', 'Small, optional steps you can adjust.'],
              ['04', 'See what is changing', 'A progress loop designed to learn over time.'],
            ].map(([number, title, detail]) => <article key={number} className={styles.solutionItem}>
              <span>{number}</span><h3>{t(title)}</h3><p>{t(detail)}</p>
            </article>)}
          </div>
          <div className={styles.solutionFooter}><LockKeyhole size={16} aria-hidden="true" /><p>{t('The working demonstration uses fixed choices and local rules. It is not a live AI product or clinically validated care.')}</p></div>
        </div>)}

        {slide(4, <div className={`${styles.frame} ${styles.productFrame}`}>
          <div className={styles.productStory}>
            <SlideHeading number="05" eyebrow="PRODUCT EXPERIENCE" title={<>{t('A first step,')}<br /><em>{t('made personal.')}</em></>} lead="An interactive look at the current local prototype—not a live AI session." />
            <div className={styles.productProof}>
              <p><Check size={15} aria-hidden="true" />{t('Choose an everyday goal')}</p>
              <p><Check size={15} aria-hidden="true" />{t('Adjust the perceived difficulty')}</p>
              <p><Check size={15} aria-hidden="true" />{t('Explore an optional next step')}</p>
              <span>{t('Inputs stay in this session. Nothing is sent or saved.')}</span>
            </div>
          </div>
          <div className={styles.mockupShell}><div className={styles.mockupTop}><span /><span /><span /><small>{t('FEARLESSU · LOCAL DEMO')}</small></div><HeroProductPreview /></div>
        </div>, styles.productSlide)}

        {slide(5, <div className={styles.frame}>
          <SlideHeading number="06" eyebrow="HOW IT WORKS" title={<>{t('A clear path from')}<br /><em>{t('insight to practice.')}</em></>} lead="The intended experience makes every suggestion explainable and every next step optional." />
          <ol className={styles.processFlow}>
            {process.map((step, index) => {
              const Icon = step.icon;
              return <li key={step.label} className={styles.processItem}>
                <div className={styles.processIcon}><Icon size={21} strokeWidth={1.5} aria-hidden="true" /><span>0{index + 1}</span></div>
                {index < process.length - 1 && <span className={styles.processConnector} aria-hidden="true" />}
                <h3>{t(step.label)}</h3><p>{t(step.description)}</p>
              </li>;
            })}
          </ol>
          <p className={styles.evidenceNote}><span className={styles.statusDot} />{t('The current prototype demonstrates an in-session loop; it does not persist progress between visits.')}</p>
        </div>)}

        {slide(6, <div className={styles.frame}>
          <SlideHeading number="07" eyebrow="TECHNOLOGY & TRUST" title={<>{t('Build with evidence.')}<br /><em>{t('Earn the right to scale.')}</em></>} lead="A deliberate technology path separates what exists today from what responsible AI could become." />
          <div className={styles.techColumns}>
            <article className={styles.techCard} data-state="built">
              <span className={styles.stateTag}><span />{t('BUILT IN PROTOTYPE')}</span><h3>{t('Structured foundation')}</h3>
              <ul><li>{t('CBT-informed interaction patterns')}</li><li>{t('Deterministic local rules')}</li><li>{t('Temporary, in-session reflection')}</li></ul>
              <small>{t('No live model or stored health data.')}</small>
            </article>
            <article className={styles.techCard} data-state="planned">
              <span className={styles.stateTag}><span />{t('PLANNED')}</span><h3>{t('Personalization layer')}</h3>
              <ul><li>{t('Constrained AI personalization')}</li><li>{t('Progress insights and user control')}</li><li>{t('Privacy-first architecture and human escalation paths')}</li></ul>
              <small>{t('Requires technical, privacy, and safety review.')}</small>
            </article>
            <article className={styles.techCard} data-state="research">
              <span className={styles.stateTag}><span />{t('LONG-TERM RESEARCH')}</span><h3>{t('Expert-led discovery')}</h3>
              <ul><li>{t('Clinically reviewed protocols')}</li><li>{t('Candidate exercises for evaluation')}</li><li>{t('Appropriate clinical validation')}</li></ul>
              <small>{t('Research vision only; not implemented.')}</small>
            </article>
          </div>
          <p className={styles.privacyLine}><LockKeyhole size={15} aria-hidden="true" />{t('Privacy-conscious by design is a product requirement—not a claim of production-grade security today.')}</p>
          <p id="ai-safety" className={`${styles.privacyLine} ${styles.supportLine}`}>
            <HeartHandshake size={15} aria-hidden="true" />
            {t('Human support routes must be clear. This prototype is not care or an emergency service.')}
            <a href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer">{t('Find a helpline')} <ArrowUpRight size={13} aria-hidden="true" /></a>
          </p>
        </div>)}

        {slide(7, <div className={styles.frame}>
          <SlideHeading number="08" eyebrow="COMPETITIVE DIFFERENTIATION" title={<>{t('From answers')}<br /><em>{t('to a practice journey.')}</em></>} lead="A product thesis to test—not a claim of proven superiority." />
          <div className={styles.comparisonTable} role="table" aria-label={t('Category-level product design comparison')}>
            <div className={styles.comparisonHeader} role="row"><span role="columnheader">{t('CATEGORY')}</span><span role="columnheader">{t('COMMON DESIGN FOCUS*')}</span><span role="columnheader">{t('FEARLESSU HYPOTHESIS')}</span></div>
            {[
              ['AI chat companions', 'Open-ended conversation', 'Guided, bounded steps'],
              ['Meditation apps', 'Mindfulness and relaxation', 'Cognitive reflection + practice'],
              ['Digital CBT programs', 'Structured exercises', 'Personalization + visible feedback'],
            ].map(([category, focus, hypothesis]) => <div className={styles.comparisonRow} role="row" key={category}>
              <strong role="cell">{t(category)}</strong><span role="cell">{t(focus)}</span><span role="cell"><ArrowRight size={14} aria-hidden="true" />{t(hypothesis)}</span>
            </div>)}
            <div className={`${styles.comparisonRow} ${styles.ownRow}`} role="row"><strong role="cell">{t('FearlessU today')}</strong><span role="cell">{t('Local-rules prototype')}</span><span role="cell"><Check size={14} aria-hidden="true" />{t('An interaction concept to validate')}</span></div>
          </div>
          <p className={styles.competitorFootnote}>{t('*Category-level framing only. Products vary; no named-product audit, head-to-head benchmark, or defensible moat is claimed.')}</p>
        </div>)}

        {slide(8, <div className={styles.frame}>
          <SlideHeading number="09" eyebrow="BUSINESS MODEL" title={<>{t('Several paths to impact.')}<br /><em>{t('All still hypotheses.')}</em></>} lead="Potential models to validate alongside user need, buyer fit, privacy, and appropriate evidence." />
          <div className={styles.businessGrid}>
            {[
              { icon: Sparkles, name: 'Freemium → premium', audience: 'Direct-to-consumer', detail: 'Optional subscription for guided journeys and progress tools.' },
              { icon: Compass, name: 'Institutional pilot', audience: 'Universities', detail: 'A scoped wellbeing or student-success partnership.' },
              { icon: Heart, name: 'Workplace wellbeing', audience: 'Employers', detail: 'Voluntary access, shaped by buyer requirements and safeguards.' },
              { icon: Brain, name: 'Research partnerships', audience: 'Healthcare & research', detail: 'Expert-governed collaboration; not a current care channel.' },
            ].map((model) => {
              const Icon = model.icon;
              return <article className={styles.businessCard} key={model.name}>
                <Icon size={19} aria-hidden="true" /><span>{t('PROPOSED MODEL')}</span>
                <h3>{t(model.name)}</h3><strong>{t(model.audience)}</strong><p>{t(model.detail)}</p>
              </article>;
            })}
          </div>
          <p className={styles.evidenceNote}><span className={styles.statusDot} />{t('No revenue, pricing, signed partnerships, or market size is claimed. These models are unvalidated.')}</p>
        </div>)}

        {slide(9, <div className={`${styles.frame} ${styles.visionFrame}`}>
          <div className={styles.visionVisual} aria-hidden="true"><span /><span /><span /><Sparkles size={28} /></div>
          <SlideHeading number="10" eyebrow="THE VISION" title={<>{t('A world where')}<br /><em>{t('fear doesn’t set the limits.')}</em></>} lead="An intelligent, human-centered companion that helps people build healthier thinking patterns—one thoughtful step at a time." />
          <div className={styles.visionPrinciples}>
            <span>{t('AI with clear boundaries')}</span><i /><span>{t('Psychology grounded in evidence')}</span><i /><span>{t('People in control')}</span>
          </div>
          <p className={styles.visionNote}>{t('Ambition is not evidence. Clinical review, safety evaluation, and validation come before therapeutic claims.')}</p>
        </div>, styles.visionSlide)}

        {slide(10, <div className={`${styles.frame} ${styles.founderFrame}`}>
          <div className={styles.founderPortrait}>
            <Image src={publicAssetPath('/media/vladyslav-konrad.jpg')} width={966} height={1024} sizes="(max-width: 700px) 45vw, 320px" alt={t('Portrait of FearlessU founder Vladyslav Konrad')} />
            <span>{t('SOLO TECHNICAL FOUNDER')}</span>
          </div>
          <div className={styles.founderStory}>
            <SlideHeading number="11" eyebrow="THE FOUNDER" title={<>{t('Vladyslav')}<br /><em>{t('Konrad.')}</em></>} lead={founder.bio} />
            <div className={styles.founderFacts}>
              <p><span>01</span>{t('Software Engineering background')}</p>
              <p><span>02</span>{t('Java development experience')}</p>
              <p><span>03</span>{t('AI & software engineering interests')}</p>
              <p><span>04</span>{t('Product vision & technical leadership')}</p>
            </div>
            <p className={styles.founderBoundary}>{t('Clinical design and therapeutic research require qualified collaborators. No clinical qualification is claimed.')}</p>
          </div>
        </div>)}

        {slide(11, <>
          <div className={styles.closingGlow} aria-hidden="true" />
          <div className={`${styles.frame} ${styles.closingFrame}`}>
            <p className={styles.eyebrow}><span>12</span>{t('THE NEXT STEP STARTS HERE')}</p>
            <h2>FEARLESS<span>U</span></h2>
            <p className={styles.tagline}>{t('Life Beyond Fear. Life Beyond Limits.')}</p>
            <p className={styles.closingText}>{t('Let’s build a more thoughtful future for mental wellness—grounded in evidence, designed around people.')}</p>
            <div className={styles.closingActions}>
              <a className={styles.primaryButton} href={`mailto:${founderContact.email}?subject=${encodeURIComponent('FearlessU — research & product collaboration')}`}>{t('Start a conversation')} <ArrowUpRight size={16} aria-hidden="true" /></a>
              <a className={styles.secondaryButton} href={founderContact.linkedin} target="_blank" rel="noopener noreferrer">{t('Connect with the founder')} <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
            <p className={styles.closingAsk}>{t('Seeking research partners, usability collaborators, and qualified clinical reviewers.')}</p>
          </div>
        </>, styles.closing)}
      </main>

      <footer className={styles.controls}>
        <span className={styles.keyboardHint}>{t('ARROW KEYS TO NAVIGATE')}</span>
        <nav className={styles.slideDots} aria-label={t('Presentation slides')}>
          {slideIds.map((id, index) => <button
            type="button" key={id} aria-label={`${t('Go to slide')} ${index + 1}: ${t(slideLabels[index])}`}
            aria-current={active === index ? 'step' : undefined}
            onClick={() => goTo(index)}
          />)}
        </nav>
        <div className={styles.slideControls}>
          <span className={styles.counter}>{String(active + 1).padStart(2, '0')} <i>/</i> 12</span>
          <button type="button" aria-label={t('Previous slide')} onClick={() => goTo(active - 1)} disabled={active === 0}><ArrowLeft size={17} aria-hidden="true" /></button>
          <button type="button" aria-label={t('Next slide')} onClick={() => goTo(active + 1)} disabled={active === slideIds.length - 1}><ArrowRight size={17} aria-hidden="true" /></button>
        </div>
      </footer>
    </div>
  );
}
