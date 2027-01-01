import Bean from 'shared/assets/rating-bean.svg?react';
import cls from './RatingWidget.module.scss';

interface StarIconProps {
  filled: boolean;
  clickable?: boolean;
  color?: string;
}
const BeanIcon: React.FC<StarIconProps> = ({ filled, color, clickable = false }) => (
  <Bean
    className={`${filled ? cls.filledStar : cls.emptyStar} ${clickable && cls.clickable}`}
    style={{ flexShrink: 0, fill: color }}
  />
);

export default BeanIcon;
