import type React from "react";
import { Route, Routes } from "react-router";
import SideMenu from "../Menu/SideMenu";

interface RouterProps {
  onToggleTheme: () => void;
  isDark: boolean;
}

const Router: React.FC<RouterProps> = ({ onToggleTheme, isDark }) => {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <SideMenu onToggleTheme={onToggleTheme} isDark={isDark} />
      <Routes></Routes>
    </div>
  );
};

export default Router;
