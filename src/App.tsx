import { BrowserRouter } from "react-router";
import ThemeProviderAnt from "./theme/ThemeProviderAnt";
import { useStore } from "./stores/MobxStoreProvider";
import Router from "./Router/Router";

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
