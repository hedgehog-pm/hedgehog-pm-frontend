import React, { useLayoutEffect } from "react";
import { ConfigProvider, theme } from "antd";
import { observer } from "mobx-react-lite";

import { colors } from "./colors";
import { getThemeConfig } from "./theme";
import { useStore } from "../stores/MobxStoreProvider";

interface ThemeProviderProps {
  children: React.ReactNode;
}

const ThemeColorVariables = observer(function ThemeColorVariables({
  children,
}: ThemeProviderProps) {
  const { token } = theme.useToken();
  const { themeStore } = useStore();

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = themeStore.isDarkMode
      ? "dark"
      : "light";
    document.body.classList.toggle("dark", themeStore.isDarkMode);
    const variables = {
      "--app-color-primary": token.colorPrimary,
      "--app-color-text": token.colorText,
      "--app-color-link-hover": token.colorLinkHover,
      "--app-color-bg-text-hover": token.colorBgTextHover,
      "--app-color-bg-text-active": token.colorBgTextActive,
      "--app-color-primary-bg-hover": token.colorPrimaryBgHover,
      "--app-color-primary-soft": themeStore.isDarkMode
        ? colors.COLOR_PRIMARY_SOFT_DARK
        : colors.COLOR_PRIMARY_SOFT,
      "--app-color-gray-6": colors.grayPalette["gray-6"],
      "--app-color-active-text": themeStore.isDarkMode
        ? colors.grayPalette["gray-1"]
        : token.colorWhite,
    };

    Object.entries(variables).forEach(([name, value]) => {
      document.body.style.setProperty(name, value);
    });

    return () => {
      Object.keys(variables).forEach((name) =>
        document.body.style.removeProperty(name),
      );
    };
  }, [token, themeStore.isDarkMode]);

  return <>{children}</>;
});

const ThemeProviderAnt: React.FC<ThemeProviderProps> = ({ children }) => {
  const { themeStore } = useStore();

  return (
    <ConfigProvider theme={getThemeConfig(themeStore.isDarkMode)}>
      <ThemeColorVariables>{children}</ThemeColorVariables>
    </ConfigProvider>
  );
};

export default observer(ThemeProviderAnt);
