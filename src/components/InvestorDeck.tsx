'use client';

import Image from 'next/image';
import { AncientVision } from './AncientVision';
import { LaurelMark } from './LaurelMark';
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
  MessageCircle,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { founder } from '@/data/businessContent';
import { founderContact } from '@/data/partnerContent';
import { useLanguage } from '@/i18n/LanguageProvider';
import { publicAssetPath } from '@/lib/public-asset-path';
import { deckDuration, deckEase } from '@/lib/deck-motion';
import { HeroProductPreview } from './journey/HeroProductPreview';
import styles from './InvestorDeck.module.css';

const slideIds = Array.from({ length: 14 }, (_, index) => `slide-${String(index + 1).padStart(2, '0')}`);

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
  'What we’ve learned',
  'Our solution',
  'Product demo',
  'How it works',
  'Technology',
  'Competitors',
  'Business model',
  'Roadmap',
  'Vision',
  'Founder',
  'The ask',
];

const competitorSources = [
  { name: 'Wysa', href: 'https://www.wysa.com/clinical-evidence' },
  { name: 'Youper', href: 'https://www.youper.ai/' },
  { name: 'Headspace', href: 'https://www.headspace.com/app' },
  { name: 'Woebot (legacy)', href: 'https://woebothealth.com/' },
  { name: 'FearlessU', href: undefined },
];

const competitorRows = [
  { label: 'Focus', values: ['CBT-based emotional support', 'CBT-informed mood & anxiety support', 'Meditation, sleep & mental wellness', 'CBT chatbot; legacy consumer app', 'Speaking-confidence practice'] },
  { label: 'Experience structure', values: ['AI chat + guided exercises', 'Conversational CBT exercises', 'Courses, meditations & coaching', 'Scripted, structured CBT dialogue', 'Fixed-choice local-rules prototype'] },
  { label: 'Personalization', values: ['AI-personalized support', 'AI-guided personalization', '[VERIFY: current personalization features]', '[VERIFY: current product availability]', 'None today; constrained AI planned'] },
  { label: 'Progress', values: ['Mood tracking', 'Mood tracking', '[VERIFY: user-facing progress tools]', '[VERIFY: current access and tracking]', 'No saved progress'] },
  { label: 'Clinical evidence', values: ['Peer-reviewed research reported by Wysa', 'Stanford research publicly reported by Youper', '[VERIFY: evidence specific to listed programs]', '[VERIFY: study citations and current relevance]', 'No clinical validation claimed'] },
];

const roadmap = [
  { phase: 'Months 0–2', title: 'Learn & test', items: ['Student interviews: [FILL IN: target count]', 'Prototype usability tests: [FILL IN: target count]'] },
  { phase: 'Months 2–4', title: 'Review & refine', items: ['Clinical advisor onboarded: [FILL IN: date/role]', 'Privacy and safety review: [FILL IN: reviewer or target]'] },
  { phase: 'Months 4–6', title: 'Prepare a pilot', items: ['University pilot proposal: [FILL IN: target date]', 'Pilot readiness: [FILL IN: measurable target]'] },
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
  const navigation = useRef<{ frame: number; target: number } | null>(null);

  const cancelNavigation = useCallback(() => {
    if (navigation.current) window.cancelAnimationFrame(navigation.current.frame);
    navigation.current = null;
    if (scrollArea.current) delete scrollArea.current.dataset.navigating;
  }, []);

  const goTo = useCallback((index: number) => {
    const target = Math.min(slideIds.length - 1, Math.max(0, index));
    const root = scrollArea.current;
    const slide = slides.current[target];
    if (!root || !slide) return;
    cancelNavigation();
    const start = root.scrollTop;
    const end = slide.getBoundingClientRect().top - root.getBoundingClientRect().top + start;
    if (window.location.hash !== `#${slideIds[target]}`) {
      window.history.pushState(null, '', `#${slideIds[target]}`);
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(end - start) < 2) {
      root.scrollTo({ top: end, behavior: 'instant' });
      setActive(target);
      return;
    }
    root.dataset.navigating = 'true';
    const duration = deckDuration(end - start, root.clientHeight);
    let started: number | undefined;
    const tick = (time: number) => {
      started ??= time;
      const progress = Math.min(1, (time - started) / duration);
      root.scrollTop = start + (end - start) * deckEase(progress);
      if (progress < 1) {
        navigation.current = { frame: window.requestAnimationFrame(tick), target };
      } else {
        root.scrollTop = end;
        cancelNavigation();
        setActive(target);
      }
    };
    navigation.current = { frame: window.requestAnimationFrame(tick), target };
  }, [cancelNavigation]);

  useEffect(() => {
    const root = scrollArea.current;
    if (!root) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (navigation.current) return;
      const marker = root.getBoundingClientRect().top + root.clientHeight * 0.4;
      let current = 0;
      slides.current.forEach((slide, index) => {
        if (slide && slide.getBoundingClientRect().top <= marker) current = index;
      });
      setActive(current);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(measure); };
    const followHash = () => {
      let id = 'slide-01';
      try { id = decodeURIComponent(window.location.hash.slice(1)) || id; } catch { return; }
      const element = document.getElementById(id);
      const slide = element?.closest<HTMLElement>('[data-slide]');
      if (slide && root.contains(slide)) {
        root.scrollTo({
          top: slide.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop,
          behavior: 'instant',
        });
        schedule();
      }
    };
    root.addEventListener('scroll', schedule, { passive: true });
    const interrupt = () => { if (navigation.current) { cancelNavigation(); schedule(); } };
    root.addEventListener('wheel', interrupt, { passive: true });
    root.addEventListener('touchstart', interrupt, { passive: true });
    root.addEventListener('pointerdown', interrupt, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', followHash);
    window.addEventListener('popstate', followHash);
    followHash();
    schedule();
    return () => {
      root.removeEventListener('scroll', schedule);
      root.removeEventListener('wheel', interrupt);
      root.removeEventListener('touchstart', interrupt);
      root.removeEventListener('pointerdown', interrupt);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', followHash);
      window.removeEventListener('popstate', followHash);
      window.cancelAnimationFrame(frame);
      cancelNavigation();
    };
  }, [cancelNavigation]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, select, textarea, [contenteditable="true"], video, audio')) return;
      if (event.key === ' ' && target instanceof HTMLElement && target.closest('button, a, summary')) return;
      if (target instanceof HTMLElement && target.closest('[data-comparison-scroll]') && ['ArrowLeft', 'ArrowRight'].includes(event.key)) return;

      const root = scrollArea.current;
      const currentIndex = navigation.current?.target ?? active;
      const currentSlide = slides.current[active];
      if (root && currentSlide && !(target instanceof HTMLElement && target.closest('button, a, summary'))) {
        const viewport = root.getBoundingClientRect();
        const bounds = currentSlide.getBoundingClientRect();
        const forward = ['ArrowDown', 'PageDown', ' '].includes(event.key);
        const backward = ['ArrowUp', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey);
        if ((forward && !event.shiftKey && bounds.bottom > viewport.bottom + 2) ||
            (backward && bounds.top < viewport.top - 2)) return;
      }

      if (event.key === ' ' && event.shiftKey) {
        event.preventDefault();
        goTo(currentIndex - 1);
      } else if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(event.key)) {
        event.preventDefault();
        goTo(currentIndex + 1);
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) {
        event.preventDefault();
        goTo(currentIndex - 1);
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
  }, [active, goTo]);

  const slide = (index: number, content: ReactNode, extraClass?: string) => (
    <section
      id={slideIds[index]}
      key={slideIds[index]}
      ref={(element) => { slides.current[index] = element; }}
      className={`${styles.slide} ${extraClass ?? ''}`}
      data-slide={index + 1}
      data-active={active === index ? 'true' : undefined}
      inert={active !== index}
      aria-label={`${String(index + 1).padStart(2, '0')} / 14 · ${t(slideLabels[index])}`}
    >
      {content}
    </section>
  );

  return (
    <div className={styles.deck}>
      <header className={styles.topbar}>
        <a className={styles.wordmark} href="#slide-01" onClick={(event) => { event.preventDefault(); goTo(0); }}>
          <span className={styles.laurel}><LaurelMark /></span>
          FEARLESS<span>U</span>
        </a>
        <div className={styles.topbarRight}>
          <span className={styles.deckLabel}>{t('ACCELERATOR PRESENTATION')}</span>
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
          <AncientVision active={active === 0} />
          <div className={styles.coverShade} aria-hidden="true" />
          <div className={`${styles.frame} ${styles.coverFrame}`}>
            <div className={styles.coverCopy}>
              <p className={styles.eyebrow}><span>01</span>{t('A HUMAN-CENTERED AI VISION')}</p>
              <h1>FEARLESS<span>U</span></h1>
              <p className={styles.tagline}>{t('Life Beyond Fear. Life Beyond Limits.')}</p>
              <p className={styles.coverDescription}>{t('A more thoughtful way to turn fear into a next step.')}</p>
              <p className={styles.coverFilmLabel}>{t('An original film inspired by Alexander the Great.')}</p>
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
              <div className={styles.hypothesis}><span>{t('INITIAL BEACHHEAD')}</span><strong>{t('Adult students · everyday speaking confidence')}</strong></div>
            </div>
          </div>
        </div>)}

        {slide(3, <div className={styles.frame}>
          <SlideHeading number="04" eyebrow="EARLY VALIDATION" title={<>{t('What we’ve')}<br /><em>{t('learned so far.')}</em></>} lead="Early discovery, not clinical evidence." />
          <div className={styles.validationGrid}>
            <article className={styles.validationCard}><span>{t('STUDENT INTERVIEWS')}</span><strong>{t('[FILL IN: number of student interviews]')}</strong></article>
            <article className={styles.validationCard}><span>{t('KEY FINDINGS')}</span><strong>{t('[FILL IN: key finding 1]')}</strong><p>{t('[FILL IN: key finding 2]')}</p></article>
            <article className={styles.validationCard}><span>{t('SURVEY')}</span><strong>{t('[FILL IN: survey size and result]')}</strong></article>
          </div>
          <blockquote className={styles.validationQuote}><span>{t('IN THEIR WORDS')}</span><p>“{t('[FILL IN: one anonymized quote]')}”</p></blockquote>
          <p className={styles.validationCaption}>{t('Early discovery, not clinical evidence.')}</p>
        </div>)}

        {slide(4, <div className={styles.frame}>
          <SlideHeading number="05" eyebrow="OUR SOLUTION" title={<>{t('Not another chatbot.')}<br /><em>{t('A structured practice journey.')}</em></>} lead="Structured CBT-informed practice today; AI personalization later, within strict boundaries." />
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
        </div>)}

        {slide(5, <div className={`${styles.frame} ${styles.productFrame}`}>
          <div className={styles.productStory}>
            <SlideHeading number="06" eyebrow="PRODUCT DEMO" title={<>{t('A first step,')}<br /><em>{t('made personal.')}</em></>} lead="An interactive look at the current local-rules prototype." />
            <div className={styles.productProof}>
              <p><Check size={15} aria-hidden="true" />{t('Choose an everyday goal')}</p>
              <p><Check size={15} aria-hidden="true" />{t('Adjust the perceived difficulty')}</p>
              <p><Check size={15} aria-hidden="true" />{t('Explore an optional next step')}</p>
              <span>{t('Inputs stay in this session. Nothing is sent or saved.')}</span>
              <p className={styles.demoSafety}>{t('Not care or an emergency service.')} <a href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer">{t('Find a helpline')}</a></p>
            </div>
          </div>
          <div className={styles.mockupShell}><div className={styles.mockupTop}><span /><span /><span /><small>{t('FEARLESSU · LOCAL DEMO')}</small></div><HeroProductPreview /></div>
        </div>, styles.productSlide)}

        {slide(6, <div className={styles.frame}>
          <SlideHeading number="07" eyebrow="HOW IT WORKS" title={<>{t('A clear path from')}<br /><em>{t('insight to practice.')}</em></>} lead="Understand → Track → Reflect → Practice → Improve." />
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
        </div>)}

        {slide(7, <div className={styles.frame}>
          <SlideHeading number="08" eyebrow="TECHNOLOGY & TRUST" title={<>{t('Build with evidence.')}<br /><em>{t('Earn the right to scale.')}</em></>} lead="A clear path from local prototype to carefully reviewed AI." />
          <div className={styles.techColumns}>
            <article className={styles.techCard} data-state="built">
              <span className={styles.stateTag}><span />{t('BUILT IN PROTOTYPE')}</span><h3>{t('Structured foundation')}</h3>
              <ul><li>{t('CBT-informed interaction patterns')}</li><li>{t('Deterministic local rules')}</li><li>{t('Temporary, in-session reflection')}</li></ul>
            </article>
            <article className={styles.techCard} data-state="planned">
              <span className={styles.stateTag}><span />{t('PLANNED')}</span><h3>{t('Personalization layer')}</h3>
              <ul><li>{t('Constrained AI personalization')}</li><li>{t('Progress insights and user control')}</li><li>{t('Privacy-first architecture and human escalation paths')}</li></ul>
            </article>
            <article className={styles.techCard} data-state="research">
              <span className={styles.stateTag}><span />{t('LONG-TERM RESEARCH')}</span><h3>{t('Expert-led discovery')}</h3>
              <ul><li>{t('Clinically reviewed protocols')}</li><li>{t('Candidate exercises for evaluation')}</li><li>{t('Appropriate clinical validation')}</li></ul>
            </article>
          </div>
          <p id="ai-safety" className={`${styles.privacyLine} ${styles.supportLine}`}>
            <HeartHandshake size={15} aria-hidden="true" />
            {t('Not care or an emergency service.')}
            <a href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer">{t('Find a helpline')} <ArrowUpRight size={13} aria-hidden="true" /></a>
          </p>
        </div>)}

        {slide(8, <div className={styles.frame}>
          <SlideHeading number="09" eyebrow="COMPETITORS" title={<>{t('A clear wedge')}<br /><em>{t('in a crowded field.')}</em></>} lead="Bounded, step-by-step speaking-confidence practice for adult students." />
          <div className={styles.comparisonScroll} data-comparison-scroll tabIndex={0}>
            <div className={styles.comparisonTable} role="table" aria-label={t('Named product comparison')}>
              <div className={styles.comparisonHeader} role="row"><span role="columnheader">{t('DIMENSION')}</span>{competitorSources.map((source) => <span role="columnheader" key={source.name}>{source.href ? <a href={source.href} target="_blank" rel="noopener noreferrer">{source.name}<ArrowUpRight size={11} aria-hidden="true" /></a> : source.name}</span>)}</div>
              {competitorRows.map((row) => <div className={styles.comparisonRow} role="row" key={row.label}>
                <strong role="rowheader">{t(row.label)}</strong>{row.values.map((value, index) => <span role="cell" key={`${row.label}-${competitorSources[index].name}`}>{t(value)}</span>)}
              </div>)}
            </div>
          </div>
          <p className={styles.competitorFootnote}>{t('Based on public information; not a benchmark.')}</p>
        </div>)}

        {slide(9, <div className={styles.frame}>
          <SlideHeading number="10" eyebrow="BUSINESS MODEL" title={<>{t('Start with one')}<br /><em>{t('focused pilot hypothesis.')}</em></>} />
          <article className={styles.primaryPilot}>
            <div><span>{t('PRIMARY HYPOTHESIS')}</span><h3>{t('Primary hypothesis: university wellbeing pilot')}</h3></div>
            <p><strong>{t('Buyer')}</strong> · {t('University wellbeing or student-support team')}</p>
            <p><strong>{t('Measure')}</strong> · {t('Usability, engagement, perceived usefulness, and safety signals')}</p>
            <p><strong>{t('Duration')}</strong> · {t('[FILL IN: rough pilot duration]')}</p>
          </article>
          <div className={styles.laterOptions}>
            <h3>{t('Later options')}</h3>
            {[
              'D2C subscription',
              'Employers',
              'Research partnerships',
            ].map((option) => <span key={option}>{t(option)}</span>)}
          </div>
        </div>)}

        {slide(10, <div className={styles.frame}>
          <SlideHeading number="11" eyebrow="ROADMAP · NEXT 6 MONTHS" title={<>{t('Prove the need.')}<br /><em>{t('Prepare responsibly.')}</em></>} />
          <div className={styles.roadmap}>
            {roadmap.map((phase) => <article className={styles.roadmapPhase} key={phase.phase}>
              <span>{t(phase.phase)}</span><h3>{t(phase.title)}</h3>
              <ul>{phase.items.map((item) => <li key={item}>{t(item)}</li>)}</ul>
            </article>)}
          </div>
        </div>)}

        {slide(11, <div className={`${styles.frame} ${styles.visionFrame}`}>
          <div className={styles.visionVisual} aria-hidden="true"><span /><span /><span /><Sparkles size={28} /></div>
          <SlideHeading number="12" eyebrow="THE VISION" title={<>{t('A world where')}<br /><em>{t('fear doesn’t set the limits.')}</em></>} lead="An intelligent, human-centered companion that helps people build healthier thinking patterns—one thoughtful step at a time." />
          <div className={styles.visionPrinciples}>
            <span>{t('AI with clear boundaries')}</span><i /><span>{t('Psychology grounded in evidence')}</span><i /><span>{t('People in control')}</span>
          </div>
        </div>, styles.visionSlide)}

        {slide(12, <div className={`${styles.frame} ${styles.founderFrame}`}>
          <div className={styles.founderPortrait}>
            <Image src={publicAssetPath('/media/vladyslav-konrad.jpg')} width={966} height={1024} sizes="(max-width: 700px) 45vw, 320px" alt={t('Portrait of FearlessU founder Vladyslav Konrad')} />
            <span>{t('SOLO TECHNICAL FOUNDER')}</span>
          </div>
          <div className={styles.founderStory}>
            <SlideHeading number="13" eyebrow="THE FOUNDER" title={<>{t('Vladyslav')}<br /><em>{t('Konrad.')}</em></>} lead={founder.bio} />
            <div className={styles.founderFacts}>
              <p><span>01</span>{t('Software Engineering background')}</p>
              <p><span>02</span>{t('Java development experience')}</p>
              <p><span>03</span>{t('AI & software engineering interests')}</p>
              <p><span>04</span>{t('Product vision & technical leadership')}</p>
            </div>
            <p className={styles.founderBoundary}>{t('Building with a clinical advisor:')} {t("[FILL IN: name/role or 'in conversation with ...']")}</p>
            <p className={styles.founderBoundary}>{t('No clinical qualification is claimed.')}</p>
          </div>
          <section className={styles.claims} aria-labelledby="claims-title">
            <h3 id="claims-title">{t('What we claim, and what we don’t')}</h3>
            <div className={styles.claimsColumns}>
              <article><span>{t('EXISTS TODAY')}</span><p>{t('Local-rules prototype; no live AI; no stored data.')}</p></article>
              <article><span>{t('PLANNED')}</span><p>{t('Constrained AI personalization; privacy-first architecture.')}</p></article>
              <article><span>{t('RESEARCH VISION')}</span><p>{t('Clinical review and validation.')}</p></article>
            </div>
            <p className={styles.claimSafety}>{t('Not care, not an emergency service')} · <a href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer">{t('Find a helpline')}</a></p>
          </section>
        </div>)}

        {slide(13, <div className={`${styles.frame} ${styles.askFrame}`}>
          <SlideHeading number="14" eyebrow="THE ASK" title={<>{t('What we’re')}<br /><em>{t('looking for.')}</em></>} />
          <div className={styles.askCards}>
            <article><span>{t('FUNDING / SUPPORT')}</span><strong>{t('[FILL IN: amount and what it covers]')}</strong></article>
            <article><span>{t('CLINICAL ADVISOR / REVIEWER')}</span><strong>{t('Help shape safe, evidence-informed product decisions.')}</strong></article>
            <article><span>{t('UNIVERSITY / USABILITY PARTNER')}</span><strong>{t('Help test the prototype with adult students.')}</strong></article>
          </div>
          <div className={styles.sixMonthOutcomes}>
            <h3>{t('What you get in 6 months:')}</h3>
            <p>{t('[FILL IN: measurable milestone 1]')} · {t('[FILL IN: measurable milestone 2]')} · {t('[FILL IN: measurable milestone 3]')}</p>
          </div>
          <div className={styles.closingActions}>
            <a className={styles.primaryButton} href={`mailto:${founderContact.email}?subject=${encodeURIComponent('FearlessU — accelerator conversation')}`}>{t('Email the founder')} <ArrowUpRight size={16} aria-hidden="true" /></a>
            <a className={styles.secondaryButton} href={founderContact.linkedin} target="_blank" rel="noopener noreferrer">{t('Connect on LinkedIn')} <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>)}
      </main>

      <footer className={styles.controls}>
        <div className={styles.currentSlide}>
          <span className={styles.keyboardHint}>{t('ARROW KEYS TO NAVIGATE')}</span>
          <span className={styles.currentLabel}>{t(slideLabels[active])}</span>
          <label className={styles.slideSelect}>
            <span className="sr-only">{t('Presentation slides')}</span>
            <select value={active} onChange={(event) => goTo(Number(event.target.value))}>
              {slideLabels.map((label, index) => <option key={label} value={index}>{String(index + 1).padStart(2, '0')} · {t(label)}</option>)}
            </select>
          </label>
        </div>
        <nav className={styles.slideDots} aria-label={t('Presentation slides')}>
          {slideIds.map((id, index) => <button
            type="button" key={id} aria-label={`${t('Go to slide')} ${index + 1}: ${t(slideLabels[index])}`}
            aria-current={active === index ? 'step' : undefined}
            onClick={() => goTo(index)}
          />)}
        </nav>
        <div className={styles.slideControls}>
          <span className={styles.counter}>{String(active + 1).padStart(2, '0')} <i>/</i> 14</span>
          <button type="button" aria-label={t('Previous slide')} onClick={() => goTo((navigation.current?.target ?? active) - 1)} disabled={active === 0 && !navigation.current}><ArrowLeft size={17} aria-hidden="true" /></button>
          <button type="button" aria-label={t('Next slide')} onClick={() => goTo((navigation.current?.target ?? active) + 1)} disabled={active === slideIds.length - 1 && !navigation.current}><ArrowRight size={17} aria-hidden="true" /></button>
        </div>
      </footer>
    </div>
  );
}
