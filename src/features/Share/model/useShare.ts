import { useState } from 'react';
import toast from 'react-hot-toast';
import { SITE_URL } from 'shared/constants/site';
import { trackEvent } from 'shared/lib/analytics';
import { getPlacePath } from 'shared/lib/paths';
import { copyText } from '../lib/copyText';
import { openShareWindow } from '../lib/openShareWindow';
import { type SharedPage } from '../types';

/** Shares a page the way this browser can: its own window, else a copied address, else the address to copy by hand. */
export const useShare = (title: string, page: SharedPage) => {
  const [urlToCopy, setUrlToCopy] = useState<string | null>(null);

  const share = async () => {
    const [path, params] =
      page.kind === 'place'
        ? [getPlacePath(page.placeId), { place_id: page.placeId }]
        : [page.path, { path: page.path }];
    trackEvent('share_click', { kind: page.kind, ...params });

    const url = `${SITE_URL}${path}`;
    if (await openShareWindow({ title, url })) return;
    if (await copyText(url)) toast.success('Link copied', { id: 'link-copied' });
    else setUrlToCopy(url);
  };

  return {
    share,
    /** The address that could be neither shared nor copied. */
    urlToCopy,
    forgetUrl: () => {
      setUrlToCopy(null);
    },
  };
};
