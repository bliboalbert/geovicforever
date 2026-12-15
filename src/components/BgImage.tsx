type Props = {
  src: string
  webpSrc?: string
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
  width?: number
  height?: number
}

/** Background-style photo with optional WebP source. */
export default function BgImage({
  src,
  webpSrc,
  alt,
  className = 'bg',
  loading,
  width,
  height,
}: Props) {
  if (!webpSrc) {
    return (
      <img
        className={className}
        src={src}
        alt={alt}
        loading={loading}
        width={width}
        height={height}
        decoding="async"
      />
    )
  }

  return (
    <picture className={`${className}-picture`}>
      <source srcSet={webpSrc} type="image/webp" />
      <img
        className={className}
        src={src}
        alt={alt}
        loading={loading}
        width={width}
        height={height}
        decoding="async"
      />
    </picture>
  )
}
