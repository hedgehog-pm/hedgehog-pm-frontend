import React from 'react';
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';
import clsx from 'clsx';

import Title from 'ui/atoms/typography/Title';

import Handle from './ui/Handle';
import classes from './ImageComparator.module.scss';

type TImageData = {
  src: string;
  name?: string;
  alt?: string;
}

type TProps = {
  leftImage: TImageData;
  rightImage: TImageData;
};

export default function ImageComparator(props: TProps) {
  const { leftImage, rightImage } = props;

  const { name: leftTitle } = leftImage;
  const { name: rightTitle } = rightImage;

  return (
    <div className={classes.container}>
      <ReactCompareSlider
        itemOne={<ReactCompareSliderImage src={leftImage.src} alt={leftTitle} />}
        itemTwo={<ReactCompareSliderImage src={rightImage.src} alt={rightTitle} />}
        handle={<Handle />}
        className={classes.image_comparator}
      />
      {[leftTitle, rightTitle].map((title, idx) => (
        <Title
          level={4}
          color="accent"
          className={clsx(classes.image_title, {
            [classes.image_title_left]: idx === 0,
            [classes.image_title_right]: idx === 1,
          })}
          key={idx}
        >
          {title}
        </Title>
      ))}
    </div>
  );
}
