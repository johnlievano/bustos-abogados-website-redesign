'use client';
import { useTranslation } from '@/components/language-provider';

import Image from 'next/image';
import { Play } from 'lucide-react';
import { useState } from 'react';

export function InterviewPlayer({ id, title }: { id: string; title: string }) {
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
        <button type="button" onClick={() => setPlaying(true)} aria-label={t("Reproducir entrevista: ${title}").replace("${title}", String(title))}>
          <Image src="/images/autoria/entrevista-ntn24.webp" alt="" fill
            sizes="(max-width: 760px) 95vw, (max-width: 1320px) 48vw, 650px" />
          <span><Play size={16} fill="currentColor" aria-hidden="true" /> {t("Reproducir entrevista")}</span>
        </button>
      )}
    </div>
  );
}
