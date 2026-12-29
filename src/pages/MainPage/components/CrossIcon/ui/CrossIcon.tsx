import cls from './CrossIcon.module.scss';

/** On a chip that takes away what it names. */
export const CrossIcon = () => (
  <svg className={cls.icon} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
