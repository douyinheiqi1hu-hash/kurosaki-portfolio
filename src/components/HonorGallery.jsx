import React, { useState } from 'react';
import './HonorGallery.css';

export default function HonorGallery({ photos, result }) {
  const [index, setIndex] = useState(0);
  const photo = photos[index];

  return (
    <div className="image-modal honor-gallery">
      <p className="honor-gallery-result">{result}</p>
      <div className="honor-gallery-tabs" role="group" aria-label="选择比赛记录">
        {photos.map((item, i) => (
          <button key={item.file} type="button" onClick={() => setIndex(i)} aria-pressed={i === index}>
            {item.opponent}
          </button>
        ))}
      </div>
      <figure aria-live="polite">
        <img width="1280" height="800" src={'/assets/' + photo.file} alt={photo.caption} />
        <figcaption>
          <span>{photo.caption}</span>
          <a href={'/assets/' + photo.file} target="_blank" rel="noreferrer">打开原尺寸图 ↗</a>
        </figcaption>
      </figure>
    </div>
  );
}
