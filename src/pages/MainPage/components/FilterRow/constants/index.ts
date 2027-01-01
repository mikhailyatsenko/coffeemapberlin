import { type ComponentType, type SVGProps } from 'react';
import OutdoorIcon from 'shared/assets/chair-icon.svg?react';
import ClockIcon from 'shared/assets/clock-icon.svg?react';
import PetsIcon from 'shared/assets/pets-icon.svg?react';
import WifiIcon from 'shared/assets/wifi-icon.svg?react';
import { type Filters } from 'shared/lib/mapAddress';
import { QUICK_FEATURES } from '../../../constants';

interface QuickChip {
  /** That of its applied value. */
  key: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** The Filters with this one too. */
  add: (filters: Filters) => Filters;
}

const FEATURE_ICONS: Record<(typeof QUICK_FEATURES)[number]['id'], QuickChip['Icon']> = {
  laptopFriendly: WifiIcon,
  outdoorSeating: OutdoorIcon,
  dogsAllowed: PetsIcon,
};

export const QUICK_CHIPS: QuickChip[] = [
  { key: 'open', label: 'Open now', Icon: ClockIcon, add: (filters) => ({ ...filters, openNow: true }) },
  ...QUICK_FEATURES.map(({ id, label }) => ({
    key: `feature ${id}`,
    label,
    Icon: FEATURE_ICONS[id],
    add: (filters: Filters) => ({ ...filters, selectedFeatureIds: [...filters.selectedFeatureIds, id] }),
  })),
];
