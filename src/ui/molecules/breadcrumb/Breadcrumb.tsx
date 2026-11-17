import React from 'react';
import { Breadcrumb } from 'antd';

import Link from 'ui/atoms/link/Link';
import Tooltip from 'ui/atoms/tooltip/Tooltip';
import { BreadcrumbItem } from 'ui/molecules/breadcrumb/types';

interface MyBreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

const getBreadcrumbItemReactNode = (item: BreadcrumbItem) => {
  if (item.to) {
    return (
      <Link to={item.to}>{item.text}</Link>
    );
  }

  return item.text;
};

const MyBreadcrumb: React.FC<MyBreadcrumbProps> = ({
  items,
  className,
}) => (
  <Breadcrumb
    className={className}
    items={items.map((item) => ({
      title: <Tooltip size="small" title={item.tooltip}><div>{getBreadcrumbItemReactNode(item)}</div></Tooltip>,
    }))}
  />
);

export default MyBreadcrumb;
