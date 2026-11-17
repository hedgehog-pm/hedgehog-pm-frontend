import { useState } from "react";
import { BrowserRouter } from "react-router";
import "./App.css";
import "./i18n/index";
import Router from "./Router/Router";
import ThemeProviderAnt from "./theme/ThemeProviderAnt";

const App = () => {
  return (
    <ThemeProviderAnt>
      <BrowserRouter>
        <Router />
      </BrowserRouter>
    </ThemeProviderAnt>
  );
};

export default App;
