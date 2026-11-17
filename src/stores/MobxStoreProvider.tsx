import React, { createContext, useContext } from 'react';
import { ThemeStore } from './ThemeStore';

class RootStore {
  themeStore: ThemeStore;

  constructor() {
    this.themeStore = new ThemeStore();
  }
}

const rootStore = new RootStore();
const StoreContext = createContext<RootStore>(rootStore);

export const MobxStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <StoreContext.Provider value={rootStore}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  return useContext(StoreContext);
};
