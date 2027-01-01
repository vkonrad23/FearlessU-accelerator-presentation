'use client';

import { ArrowLeft, ArrowUpRight, Play } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageProvider';
import { publicAssetPath } from '@/lib/public-asset-path';
import { CityFilm } from './CityFilm';
import { PitchVideo } from './journey/PitchVideo';
import { VisionFilm } from './journey/VisionFilm';
import { LaurelMark } from './LaurelMark';
import styles from './VideoLibrary.module.css';

const chapters = [
  { id: 'city-beyond-fear', number: '01', title: 'The City Beyond Fear', duration: '01:00' },
  { id: 'vision-film', number: '02', title: 'Cinematic vision', duration: '00:10' },
  { id: 'pitch', number: '03', title: 'The founder pitch', duration: '01:01' },
  { id: 'interface-recording', number: '04', title: 'Current interface recording', duration: '00:12' },
];

export function VideoLibrary() {
  const { locale, setLocale, t } = useLanguage();

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <a className={styles.wordmark} href={publicAssetPath('/')} aria-label={t('Back to the investor presentation')}>
          <span className={styles.laurel}><LaurelMark /></span>
          FEARLESS<span>U</span>
        </a>
        <div className={styles.headerActions}>
          <a className={styles.backLink} href={publicAssetPath('/')}>
            <ArrowLeft size={15} aria-hidden="true" />
            {t('Back to the investor presentation')}
          </a>
          <div className={styles.languageToggle} role="group" aria-label={t('Choose language')}>
            <button type="button" lang="en" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>EN</button>
            <button type="button" lang="uk" aria-pressed={locale === 'uk'} onClick={() => setLocale('uk')}>УКР</button>
          </div>
        </div>
      </header>

      <section className={styles.intro} aria-labelledby="video-library-title">
        <div className={styles.introVisual} aria-hidden="true"><span /><span /><span /></div>
        <div className={styles.introCopy}>
        <p className={styles.kicker}>{t('FEARLESSU ORIGINALS · FILMS & DEMOS')}</p>
        <h1 id="video-library-title">FEARLESS<span>U</span><br /><em>{t('A world beyond fear.')}</em></h1>
        <p className={styles.tagline}>{t('Life Beyond Fear. Life Beyond Limits.')}</p>
        <p className={styles.description}>{t('Explore the original concept film, founder pitch, and recording of the working interface.')}</p>
        </div>
        <nav className={styles.chapterNav} aria-label={t('Video experiences')}>
          {chapters.map((chapter) => (
            <a key={chapter.id} href={`#${chapter.id}`}>
              <span className={styles.chapterNumber}>{chapter.number}</span>
              <span>{t(chapter.title)}</span>
              <small>{chapter.duration}</small>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </section>

      <CityFilm />
      <VisionFilm />
      <PitchVideo />

      <footer className={styles.footer}>
        <p>{t('The film is a concept, the pitch describes an early vision, and the interface capture shows a local-rules prototype—not clinical outcomes or live AI.')}</p>
        <a href={publicAssetPath('/')}><Play size={14} aria-hidden="true" />{t('Return to the presentation')}</a>
      </footer>
    </main>
  );
}
