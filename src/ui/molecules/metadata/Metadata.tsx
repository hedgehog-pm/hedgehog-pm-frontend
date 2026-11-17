import React, { ReactNode } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';

import ButtonNonUi from 'ui/atoms/button/ButtonNonUi';
import DownloadAltIcon from 'ui/atoms/icons/new/DownloadAlt';
import Flex from 'ui/atoms/flex/Flex';
import Paragraph, { TParagraphColor } from 'ui/atoms/typography/Paragraph';

import { ns } from 'utils/locales';
import { download } from 'utils/files/download';

import classes from './Metadata.module.scss';

type TProps = {
  name?: string;
  value?: string;
  color?: TParagraphColor;
  isReduced?: boolean;
  fileName?: string;
  downloadable?: boolean;
  className?: string;
  classNameInner?: string;
  valueNode?: ReactNode;
  extra?: ReactNode;
  onDownload?: () => Promise<string>;
};

export default function Metadata(props: TProps) {
  const {
    name,
    value,
    color,
    isReduced,
    fileName,
    downloadable,
    className,
    classNameInner,
    valueNode,
    extra,
    onDownload,
  } = props;

  const { t } = useTranslation();

  const reducedLabel = isReduced
    ? t(`${ns.messages}:dataReduced`)
    : t(`${ns.messages}:dataNotReduced`);

  const handleDownload = async () => {
    const valueToDownload = await onDownload?.() ?? value;
    download(fileName ?? `${name}.txt`, valueToDownload ?? '');
  };

  return (
    <Flex vertical gap={6} className={className}>
      <Flex
        align="center"
        gap={8}
        className={clsx(classes.metadata, classNameInner, {
          [classes.metadata_success]: color === 'success',
          [classes.metadata_error]: color === 'error',
          [classes.metadata_secondary]: color === 'secondary',
        })}
      >
        <Paragraph variant="footnote-large" color={color} className={classes.metadata__name}>{name}</Paragraph>
        {valueNode ?? (
          <Paragraph color={color} className={classes.metadata__value}>{value}</Paragraph>
        )}
        {downloadable && (
          <ButtonNonUi className={classes.download_button} onClick={handleDownload}>
            <DownloadAltIcon />
          </ButtonNonUi>
        )}
        {extra}
      </Flex>
      {isReduced !== undefined && (
        <Paragraph variant="footnote-large" color={isReduced ? 'error' : 'success'}>{reducedLabel}</Paragraph>
      )}
    </Flex>
  );
}
