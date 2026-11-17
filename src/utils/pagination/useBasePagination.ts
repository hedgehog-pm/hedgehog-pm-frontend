import { useTranslation } from 'react-i18next';
import { type TablePaginationConfig } from 'antd/lib';

import { ns } from '../locales';

interface IBasePagination {
  basePagination: Partial<TablePaginationConfig>
}

export const useBasePagination = (): IBasePagination => {
  const { t } = useTranslation();

  const basePagination: Partial<TablePaginationConfig> = {
    locale: {
      items_per_page: t(`${ns.tables}:itemsPerPage`),
    },
  };

  return { basePagination };
};
