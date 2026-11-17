import React from 'react';

import IconButton from 'ui/atoms/iconButton/IconButton';
import LeftIndentIcon from 'ui/atoms/icons/left-indent.svg?react';
import RightIndentIcon from 'ui/atoms/icons/right-indent.svg?react';
import Tooltip from 'ui/atoms/tooltip/Tooltip';

import classes from './PanelCollapseButton.module.scss';

type TProps = {
  isOpen: boolean;
  title: string;
  onToggle: () => void;
};

export default function PanelCollapseButton(props: TProps) {
  const { isOpen, title, onToggle } = props;

  const Icon = isOpen ? RightIndentIcon : LeftIndentIcon;

  return (
    <Tooltip title={title} size="small">
      <IconButton
        variant="ghost"
        icon={<Icon className={classes.panel_collapse_button__icon} />}
        aria-label={title}
        aria-expanded={isOpen}
        onClick={onToggle}
      />
    </Tooltip>
  );
}
