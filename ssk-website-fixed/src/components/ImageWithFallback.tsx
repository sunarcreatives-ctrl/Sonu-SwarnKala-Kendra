import React, { useState } from 'react';

interface ImageWithFallbackProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  fallbackSrc?: string;
}

export function ImageWithFallback({
  src,
  fallbackSrc = '/images/cat-gold-necklace.jpg',
  alt,
  className = '',
  ...rest
}: ImageWithFallbackProps) {
  const [errored, setErrored] = useState(false);

  const resolvedSrc = !src || errored ? fallbackSrc : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (!errored) setErrored(true);
      }}
      {...rest}
    />
  );
}
