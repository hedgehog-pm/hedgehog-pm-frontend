import React, { type ComponentType } from 'react';
import clsx from 'clsx';

import DebianIcon from './debian.svg?react';
import UbuntuIcon from './ubuntu.svg?react';
import classes from 'ui/atoms/icons/preset-icon/PresetIcon.module.scss';

type TIconComponent = ComponentType<{ className?: string }>;

const PRESET_ICONS: { keyword: string; Icon: TIconComponent }[] = [
  { keyword: 'debian', Icon: DebianIcon },
  { keyword: 'ubuntu', Icon: UbuntuIcon },
];

type TProps = {
  presetName: string;
  FallbackIcon?: TIconComponent;
  className?: string;
};

export default function PresetIcon(props: TProps) {
  const { presetName, FallbackIcon, className } = props;

  const name = presetName.toLowerCase();
  const preset = PRESET_ICONS.find(({ keyword }) => name.includes(keyword));
  const Icon = preset?.Icon ?? FallbackIcon;

  if (!Icon) {
    return null;
  }

  return <Icon className={clsx(classes.preset_icon, className)} />;
}
