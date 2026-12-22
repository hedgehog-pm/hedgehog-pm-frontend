import { makeAutoObservable } from "mobx";

export class ThemeStore {
  isDarkMode: boolean = false;

  constructor() {
    makeAutoObservable(this);
    this.initTheme();
  }

  private initTheme() {
    const saved = localStorage.getItem("isDarkMode");
    const authTheme = localStorage.getItem("hedgehog.theme");
    if (saved === "true" || saved === "false") {
      this.isDarkMode = saved === "true";
    } else if (authTheme === "dark" || authTheme === "light") {
      this.isDarkMode = authTheme === "dark";
    } else {
      this.isDarkMode = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
    }
  }

  onToggleTheme = () => {
    this.setDarkMode(!this.isDarkMode);
  };

  setDarkMode = (value: boolean) => {
    this.isDarkMode = value;
    localStorage.setItem("isDarkMode", JSON.stringify(value));
    localStorage.setItem("hedgehog.theme", value ? "dark" : "light");
  };
}
