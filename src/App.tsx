import { BrowserRouter } from "react-router";
import "./App.css";
import "./i18n/index";
import Router from "./Router/Router";
import ThemeProviderAnt from "./theme/ThemeProviderAnt";
import { useStore } from "./stores/MobxStoreProvider";

const App = () => {
  const { themeStore } = useStore();

  return (
    <ThemeProviderAnt>
      <BrowserRouter>
        <Router
          onToggleTheme={themeStore.onToggleTheme}
          isDark={themeStore.isDarkMode}
        />
      </BrowserRouter>
    </ThemeProviderAnt>
  );
};

export default App;
