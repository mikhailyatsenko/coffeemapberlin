import { type ComponentType, type SVGProps } from 'react';
import OutdoorIcon from 'shared/assets/chair-icon.svg?react';
import EatsIcon from 'shared/assets/eats-icon.svg?react';
import PetsIcon from 'shared/assets/pets-icon.svg?react';
import WifiIcon from 'shared/assets/wifi-icon.svg?react';
import { type CollectionTheme } from 'shared/constants';

export const THEME_ICONS: Record<CollectionTheme['slug'], ComponentType<SVGProps<SVGSVGElement>>> = {
  work: WifiIcon,
  'breakfast-brunch': EatsIcon,
  'dog-friendly': PetsIcon,
  'outdoor-seating': OutdoorIcon,
};
