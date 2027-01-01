import clsx from 'clsx';
import { useRef } from 'react';
import ShareIcon from 'shared/assets/share-icon.svg?react';
import { CopyLinkModal } from '../components/CopyLinkModal';
import { useShare } from '../model/useShare';
import { type SharedPage } from '../types';
import cls from './ShareButton.module.scss';

interface ShareButtonProps {
  /** Names the page to those it is sent to. */
  title: string;
  page: SharedPage;
  className?: string;
}

/** Sends the address of a page on. */
export const ShareButton = ({ title, page, className }: ShareButtonProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { share, urlToCopy, forgetUrl } = useShare(title, page);

  return (
    <>
      <button ref={buttonRef} type="button" className={clsx(cls.share, className)} onClick={share}>
        <ShareIcon width={18} height={18} aria-hidden />
        Share
      </button>
      {urlToCopy && (
        <CopyLinkModal
          url={urlToCopy}
          onClose={() => {
            forgetUrl();
            buttonRef.current?.focus();
          }}
        />
      )}
    </>
  );
};
