"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useState } from "react";

const FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">
      <rect width="500" height="500" fill="#3B0764"/>
      <rect x="20" y="20" width="460" height="460" rx="24" fill="none" stroke="#E5C76B" stroke-width="2" stroke-opacity="0.45"/>
      <text x="250" y="235" text-anchor="middle" fill="#E5C76B" font-family="Georgia, serif" font-size="34" font-weight="bold">SUDHARSAN</text>
      <text x="250" y="275" text-anchor="middle" fill="#FAF7F2" font-family="sans-serif" font-size="14" letter-spacing="6">FANCY STORE</text>
    </svg>`
  );

export default function SafeImage({
  src,
  alt,
  className = "",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [imgSrc, setImgSrc] = useState(src && src.trim() ? src : FALLBACK_SVG);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_SVG) setImgSrc(FALLBACK_SVG);
      }}
      className={className}
    />
  );
}
