import { BrowserRouter } from "react-router";
import "./App.css";
import "./i18n/index";
import Router from "./Router/Router";
import ThemeProviderAnt from "./theme/ThemeProviderAnt";
import { useStore } from "./stores/MobxStoreProvider";
import { observer } from "mobx-react-lite";

const App = observer(() => {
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
});

export default App;
