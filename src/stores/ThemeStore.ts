import { makeAutoObservable } from 'mobx';

export class ThemeStore {
  isDarkMode: boolean = false;

  constructor() {
    makeAutoObservable(this);
    this.initTheme();
  }

  private initTheme() {
    const saved = localStorage.getItem('isDarkMode');
    if (saved !== null) {
      this.isDarkMode = JSON.parse(saved);
    } else {
      this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  }

  onToggleTheme = () => {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('isDarkMode', JSON.stringify(this.isDarkMode));
  };

  setDarkMode = (value: boolean) => {
    this.isDarkMode = value;
    localStorage.setItem('isDarkMode', JSON.stringify(value));
  };
}
