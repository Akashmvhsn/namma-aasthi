import { useCallback, useEffect, useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaExpand, FaPlay, FaTimes } from 'react-icons/fa';
import { mediaUrl } from '../api/client.js';
import { PlaceholderArt } from './PropertyCard.jsx';

/** Photos (max 10) + optional video, with thumbnails and a fullscreen mode. */
export default function Gallery({ images = [], video, title, category }) {
  const media = [
    ...images.map((i) => ({ type: 'image', url: mediaUrl(i.url) })),
    ...(video?.url ? [{ type: 'video', url: mediaUrl(video.url) }] : []),
  ];
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const count = media.length;

  const go = useCallback((d) => setIndex((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    if (!full) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setFull(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [full, go]);

  if (!count) {
    return <div className="gallery gallery--empty"><PlaceholderArt category={category} /></div>;
  }

  const current = media[Math.min(index, count - 1)];

  return (
    <div className={`gallery ${full ? 'gallery--full' : ''}`}>
      <div className="gallery-stage">
        {current.type === 'video' ? (
          <video key={current.url} src={current.url} controls playsInline preload="metadata" className="gallery-video" />
        ) : (
          <img src={current.url} alt={`${title} — photo ${index + 1}`} onClick={() => setFull(true)} />
        )}
        {count > 1 && (
          <>
            <button type="button" className="gallery-nav prev" onClick={() => go(-1)} aria-label="Previous"><FaChevronLeft /></button>
            <button type="button" className="gallery-nav next" onClick={() => go(1)} aria-label="Next"><FaChevronRight /></button>
          </>
        )}
        <span className="gallery-count">{index + 1} / {count}</span>
        <button type="button" className="gallery-full-btn" onClick={() => setFull((f) => !f)} aria-label={full ? 'Close fullscreen' : 'Fullscreen'}>
          {full ? <FaTimes /> : <FaExpand />}
        </button>
      </div>
      {count > 1 && (
        <div className="gallery-thumbs">
          {media.map((m, i) => (
            <button type="button" key={m.url} className={i === index ? 'on' : ''} onClick={() => setIndex(i)} aria-label={`Show ${m.type} ${i + 1}`}>
              {m.type === 'video' ? <span className="thumb-video"><FaPlay /> Video</span> : <img src={m.url} alt="" loading="lazy" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
