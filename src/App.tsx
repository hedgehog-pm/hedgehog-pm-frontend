import { BrowserRouter } from "react-router";
import ThemeProviderAnt from "./theme/ThemeProviderAnt";
import { useStore } from "./stores/MobxStoreProvider";
import Router from "./Router/Router";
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
