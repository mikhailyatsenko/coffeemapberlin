import { type ReactNode, useId } from 'react';
import cls from './LinkGroup.module.scss';

/** Links under a heading of their own. */
export const LinkGroup = ({ title, children }: { title: string; children: ReactNode }) => {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cls.group}>
      <h2 id={titleId} className={cls.title}>
        {title}
      </h2>
      {children}
    </section>
  );
};
