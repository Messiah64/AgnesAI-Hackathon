import React from "react";

type CoverImageProps = {
  src: string | null;
  alt?: string;
  className?: string;
};

export function CoverImage({ src, alt = "", className }: CoverImageProps) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div className={className ? `cover-art-fallback ${className}` : "cover-art-fallback"} aria-hidden>
        <span>Coursify</span>
      </div>
    );
  }

  return <img className={className} src={src} alt={alt} onError={() => setFailed(true)} />;
}
