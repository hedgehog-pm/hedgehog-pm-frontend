import React, { useRef } from 'react';
import { Carousel as CuiCarousel, CarouselProps } from 'antd';
import { CarouselRef } from 'antd/es/carousel';

import Flex from 'ui/atoms/flex/Flex';
import ArrowRightDoubleIcon from 'ui/atoms/icons/new/ArrowRightDouble';
import IconButton from 'ui/atoms/iconButton/IconButton';
import ArrowLeftDoubleIcon from 'ui/atoms/icons/new/ArrowLeftDouble';

import classes from './Carousel.module.scss';

type TProps = CarouselProps;

export default function Carousel(props: TProps) {
  const { children, ...rest } = props;

  const carouselRef = useRef<CarouselRef | null>(null);

  const handleLeft = () => carouselRef.current?.prev();
  const handleRight = () => carouselRef.current?.next();

  return (
    <Flex align="center" gap={6}>
      <IconButton icon={<ArrowLeftDoubleIcon />} variant="accent" onClick={handleLeft} />
      <CuiCarousel
        {...rest}
        rootClassName={classes.root}
        dots={{ className: classes.dots_container }}
        ref={carouselRef}
      >
        {children}
      </CuiCarousel>
      <IconButton icon={<ArrowRightDoubleIcon />} variant="accent" onClick={handleRight} />
    </Flex>
  );
}
