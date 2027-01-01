import { memo } from 'react';
import cls from './OpenNowFilter.module.scss';

interface OpenNowFilterProps {
  isOn: boolean;
  onToggle: () => void;
}

const OpenNowFilterComponent = ({ isOn, onToggle }: OpenNowFilterProps) => (
  <button className={cls.switch} type="button" role="switch" aria-checked={isOn} onClick={onToggle}>
    Open now
    <span className={cls.track} aria-hidden="true" />
  </button>
);

export const OpenNowFilter = memo(OpenNowFilterComponent);
