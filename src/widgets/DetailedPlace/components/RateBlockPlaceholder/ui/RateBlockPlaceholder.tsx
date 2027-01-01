import cls from './RateBlockPlaceholder.module.scss';

/** Keeps the rate block's place, at the height it has for a person without a Rating, until it shows. */
export const RateBlockPlaceholder = () => <div className={cls.placeholder} aria-hidden />;
