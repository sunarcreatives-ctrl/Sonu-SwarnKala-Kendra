import React, { useState } from 'react';

interface ImageWithFallbackProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  fallbackSrc?: string;
}

export function ImageWithFallback({
  src,
  fallbackSrc = '/images/cat-gold-necklace.webp',
  alt,
  className = '',
  width,
  height,
  loading,
  fetchPriority,
  ...rest
}: ImageWithFallbackProps) {
  const [errored, setErrored] = useState(false);

  const resolvedSrc = !src || errored ? fallbackSrc : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      width={width ?? 640}
      height={height ?? 640}
      loading={loading ?? 'lazy'}
      fetchPriority={fetchPriority}
      onError={() => {
        if (!errored) setErrored(true);
      }}
      {...rest}
    />
  );
}
