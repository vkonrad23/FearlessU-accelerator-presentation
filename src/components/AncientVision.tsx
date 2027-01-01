'use client';

import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/i18n/LanguageProvider';
import { publicAssetPath } from '@/lib/public-asset-path';
import styles from './AncientVision.module.css';

export function AncientVision({ active }: { active: boolean }) {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setEnabled(!preference.matches);
      setPaused(false);
      if (preference.matches) setReady(false);
    };
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!element || !enabled || !active || paused) {
      element?.pause();
      return;
    }
    const syncVisibility = () => {
      if (document.hidden) element.pause();
      else void element.play().catch(() => setPlaying(false));
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      element.pause();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [enabled, active, paused, failed]);

  return (
    <>
      <div className={styles.art} aria-hidden="true">
        <Image src={publicAssetPath('/media/alexander-cover-poster.webp')} alt="" fill priority sizes="100vw" />
        {enabled && !failed && (
          <video
            ref={video}
            className={ready ? styles.ready : undefined}
            src={publicAssetPath('/media/alexander-cover.mp4')}
            poster={publicAssetPath('/media/alexander-cover-poster.webp')}
            muted playsInline preload="metadata" tabIndex={-1}
            onLoadedData={() => setReady(true)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onError={() => { setFailed(true); setPlaying(false); }}
          />
        )}
      </div>
      {!failed && (
        <button
          className={styles.toggle}
          type="button"
          aria-label={playing ? t('Pause Alexander film') : t('Play Alexander film')}
          onClick={() => {
            if (playing) {
              setPaused(true);
              setPlaying(false);
            } else {
              setEnabled(true);
              setPaused(false);
            }
          }}
        >
          {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
