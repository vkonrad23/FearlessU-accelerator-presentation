'use client';

import { ArrowDownToLine, Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { useLanguage } from '@/i18n/LanguageProvider';
import { publicAssetPath } from '@/lib/public-asset-path';
import styles from './VisionFilm.module.css';

const videoPath = publicAssetPath('/media/fearlessu-life-beyond-fear-60s.mp4');
const posterPath = publicAssetPath('/media/fearlessu-life-beyond-fear-60s-poster.jpg');

export function VisionFilm() {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  const play = () => {
    const player = video.current;
    if (!player) return;
    setFailed(false);
    player.src = videoPath;
    player.load();
    void player.play().catch(() => setFailed(true));
  };

  return (
    <section id="vision-film" className={styles.section} aria-labelledby="vision-film-title">
      <div className={`page-width ${styles.inner}`}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}><span aria-hidden="true" />{t('CINEMATIC VISION')} <span className={styles.duration}>01:00</span></p>
            <h2 id="vision-film-title">{t('A world')}<br /><em>{t('beyond fear.')}</em></h2>
          </div>
          <div className={styles.copy}>
            <p>{t('A short cinematic vision of the possibility FearlessU hopes to explore through careful, evidence-informed research.')}</p>
            <p className={styles.note}>{t('Stylized illustrated concept film · Not a product demo, treatment, or evidence of clinical benefit.')}</p>
          </div>
        </header>

        <div className={styles.display}>
          <div className={styles.frame}>
            <video
              ref={video}
              id="fearlessu-vision-film"
              width={3840}
              height={2160}
              controls={started}
              playsInline
              preload="none"
              poster={posterPath}
              aria-labelledby="vision-film-title"
              aria-describedby="vision-film-description"
              onPlay={() => setStarted(true)}
              onError={() => setFailed(true)}
            >
              {t('Your browser does not support inline video. Download the concept film instead.')}
            </video>
            {!started && (
              <button type="button" className={styles.play} onClick={play} aria-label={t('Play the concept film')} aria-controls="fearlessu-vision-film">
                <span className={styles.playIcon}><Play size={25} fill="currentColor" aria-hidden="true" /></span>
                <span className={styles.playLabel}>{t('Play film')} <small>01:00</small></span>
              </button>
            )}
          </div>
        </div>

        <div className={styles.footer}>
          <p id="vision-film-description">{t('Sixty-second cinematic concept film with original synthesized score. Playback begins only when you choose to play.')}</p>
          <a href={videoPath} download><ArrowDownToLine size={15} aria-hidden="true" />{t('Download the concept film')} <span>MP4 · 4K</span></a>
        </div>
        {failed && <p role="alert" className={styles.error}>{t('The film could not start. Try the player controls or download the MP4.')}</p>}
      </div>
    </section>
  );
}
