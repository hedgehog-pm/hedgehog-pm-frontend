import { theme } from "antd";
import type { ThemeConfig } from "antd/es/config-provider/context";

import { colors } from "./colors";

const { defaultAlgorithm, darkAlgorithm } = theme;

export const getThemeConfig = (isDarkMode: boolean): ThemeConfig =>
  ({
    algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
    token: {
      fontFamily:
        "Manrope, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Oxygen",
      fontSize: 16,
      colorPrimary: colors.COLOR_PRIMARY,
      colorPrimaryBgHover: isDarkMode
        ? colors.COLOR_PRIMARY_HOVER_DARK
        : colors.COLOR_PRIMARY_HOVER_LIGHT,
      colorLinkHover: isDarkMode
        ? colors.COLOR_LINK_HOVER_DARK
        : colors.COLOR_LINK_HOVER_LIGHT,
      colorBgContainer: isDarkMode
        ? colors.COLOR_BG_CONTAINER_DARK
        : colors.COLOR_BG_CONTAINER_LIGHT,
      colorText: isDarkMode ? colors.COLOR_TEXT_DARK : colors.COLOR_TEXT_LIGHT,
    },
    components: {
      Input: {
        controlHeightSM: 34,
        controlHeight: 40,
        controlHeightLG: 42,
      },
      Select: {
        controlHeightSM: 34,
        controlHeight: 40,
        controlHeightLG: 42,
      },
      DatePicker: {
        controlHeightSM: 34,
        controlHeight: 40,
        controlHeightLG: 40,
      },
      InputNumber: {
        controlHeightSM: 34,
        controlHeight: 40,
        controlHeightLG: 42,
      },
    },
  }) as ThemeConfig;
