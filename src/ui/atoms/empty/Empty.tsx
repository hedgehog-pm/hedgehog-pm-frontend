import React from 'react';
import { observer } from 'mobx-react-lite';
import { useTranslation } from 'react-i18next';

import EmptyBushDark from '../assets/EmptyBushDark';
import EmptyBushLight from '../assets/EmptyBushLight';
import EmptyCloudRu from '../assets/EmptyCloudRu';
import EmptyCloudEn from '../assets/EmptyCloudEn';

import classes from './Empty.module.scss';
import { LocaleType } from '../../../utils/locales';
import { useStore } from '../../../stores/MobxStoreProvider';

type TProps = {
  type: 'bush' | 'cloud';
  className?: string;
}

function Empty(props: TProps) {
  const { type, className } = props;

  const { themeStore } = useStore();
  const { i18n } = useTranslation();

  const renderBushEmptyState = () => {
    if (themeStore.isDarkMode) {
      return <EmptyBushDark className={classes.bush_svg} />;
    }

    return <EmptyBushLight className={classes.bush_svg} />;
  };

  const renderCloudEmptyState = () => {
    if (i18n.language === LocaleType.RU) {
      return <EmptyCloudRu className={classes.cloud_svg} />;
    }

    return <EmptyCloudEn className={classes.cloud_svg} />;
  };

  if (type === 'bush') {
    return (
      <div className={className}>
        {themeStore.isDarkMode
          ? <EmptyBushDark className={classes.bush_svg} />
          : <EmptyBushLight className={classes.bush_svg} />}
      </div>
    );
  }

  const renderEmptyState = () => {
    if (type === 'cloud') return renderCloudEmptyState();

    return renderBushEmptyState();
  };

  return (
    <div className={className}>
      {renderEmptyState()}
    </div>
  );
}

export default observer(Empty);
