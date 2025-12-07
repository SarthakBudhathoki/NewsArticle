"use client";

import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  category: string;
  dateLabel: string;
};

export function ArticleHeroImage({ src, alt, category, dateLabel }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Normal hero at top of article */}
      <div
        className="post-image-wrap article-hero-wrap"
        style={{ cursor: "zoom-in" }}
        onClick={() => setOpen(true)}
      >
        <img
          className="post-image article-hero-image"
          src={src}
          alt={alt}
        />
        <div className="post-meta-bar">
          <span className="post-category-pill">{category}</span>
          <span className="post-date-chip">{dateLabel}</span>
        </div>
      </div>

      {/* Lightbox overlay */}
      {open && (
        <div
          className="lightbox-backdrop"
          onClick={() => setOpen(false)}
        >
          <img className="lightbox-image" src={src} alt={alt} />
        </div>
      )}
    </>
  );
}
