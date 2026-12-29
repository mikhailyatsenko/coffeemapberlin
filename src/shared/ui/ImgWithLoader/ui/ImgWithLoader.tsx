import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { clsx } from 'yet-another-react-lightbox';
import { Spinner } from 'shared/ui/Loader';

import cls from './ImgWithLoader.module.scss';

interface ImgWithLoaderProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'onLoad' | 'onError'> {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  onLoad?: () => void;
  /** Called when `src` fails to load, also when `errorFallbackUrl` takes its place. */
  onError?: () => void;
  errorFallbackUrl?: string;
}

export const ImgWithLoader = ({
  src,
  alt,
  className = '',
  loading = undefined,
  onLoad,
  onError,
  errorFallbackUrl,
  ...imgProps
}: ImgWithLoaderProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleImageLoad = () => {
    setImageLoaded(true);
    onLoad?.();
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setImageLoaded(true); // Hide loader even on error

    const target = e.currentTarget;
    if (errorFallbackUrl) {
      // The fallback itself failed: setting it again would request it forever.
      if (target.getAttribute('src') === errorFallbackUrl) return;
      target.src = errorFallbackUrl;
    }
    onError?.();
  };

  useEffect(() => {
    setImageLoaded(false);
  }, [src]);

  return (
    <>
      <img
        key={src}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={handleImageLoad}
        onError={handleImageError}
        className={clsx(cls.img, className)}
        {...imgProps}
      />
      {!imageLoaded && (
        <div className={cls.fallback}>
          <Spinner />
        </div>
      )}
    </>
  );
};
