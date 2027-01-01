'use client';

import { ArrowDownToLine } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageProvider';
import { publicAssetPath } from '@/lib/public-asset-path';
import styles from './CityFilm.module.css';

const videoPath = publicAssetPath('/media/fearlessu-city-beyond-fear.mp4');
const posterPath = publicAssetPath('/media/fearlessu-city-beyond-fear-poster.jpg');

export function CityFilm() {
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);

  return (
    <section id="city-beyond-fear" className={styles.section} aria-labelledby="city-film-title">
      <div className={`page-width ${styles.inner}`}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}>{t('FEARLESSU ORIGINAL FILM')} <span>·</span> 1080P · 60 FPS</p>
            <h2 id="city-film-title">{t('FearlessU — The City Beyond Fear')}</h2>
          </div>
          <p className={styles.description}>{t('An original 60-second, 1080p journey into FearlessU’s imagined city beyond fear.')}</p>
        </header>

        <div className={styles.display}>
          <video
            className={styles.player}
            id="fearlessu-city-film"
            width={1920}
            height={1080}
            controls
            playsInline
            preload="metadata"
            poster={posterPath}
            aria-labelledby="city-film-title"
            aria-describedby="city-film-description"
            onError={() => setFailed(true)}
            onLoadStart={() => setFailed(false)}
          >
            <source src={videoPath} type="video/mp4" />
            {t('Your browser does not support inline video. Download the film instead.')}{' '}
            <a href={videoPath}>{t('Download the city film')}</a>
          </video>
        </div>

        <div className={styles.footer}>
          <p id="city-film-description">{t('An original 60-second, 1080p journey into FearlessU’s imagined city beyond fear.')}</p>
          <a href={videoPath} download><ArrowDownToLine size={15} aria-hidden="true" />{t('Download the city film')} <span>MP4 · 1080p · 60 FPS</span></a>
        </div>
        {failed && <p role="alert" className={styles.error}>{t('The film could not load. Try again or download the MP4.')}</p>}
      </div>
    </section>
  );
}
