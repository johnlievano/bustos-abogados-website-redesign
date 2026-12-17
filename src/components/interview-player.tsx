'use client';
import { useTranslation } from '@/components/language-provider';

import Image from 'next/image';
import { Play } from 'lucide-react';
import { useState } from 'react';

export function InterviewPlayer({ id, title, poster = '/images/autoria/entrevista-ntn24.webp' }: {
  id: string; title: string; poster?: string;
}) {
  const { t } = useTranslation();

  const [playing, setPlaying] = useState(false);

  return (
    <div className="autoria-player">
      {playing ? (
        <iframe
          ref={frame => { frame?.focus(); }}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={t("Reproducir entrevista: ${title}").replace("${title}", String(title))}
          data-cms-video={id} data-cms-video-title={title} data-cms-video-poster={poster}>
          <Image src={poster} alt="" fill unoptimized={poster.startsWith('/cms-media/')}
            sizes="(max-width: 760px) 95vw, (max-width: 1320px) 48vw, 650px" />
          <span><Play size={16} fill="currentColor" aria-hidden="true" /> {t("Reproducir entrevista")}</span>
        </button>
      )}
    </div>
  );
}
