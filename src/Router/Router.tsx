import type React from "react";
import { Navigate, Route, Routes } from "react-router";
import { Layout } from "antd";
import AuthLayoutPage from "../features/auth/AuthLayoutPage";
import { ProjectRedirect } from "../features/project/ProjectRedirect";
import WorkspaceFlow from "../features/workspaces/pages/WorkspaceFlowPage/WorkspaceFlow";
import { WorkspacePages } from "../features/workspaces/WorkspacePages";

const { Content } = Layout;

interface RouterProps {
  onToggleTheme: () => void;
  isDark: boolean;
}

const Router: React.FC<RouterProps> = ({ onToggleTheme, isDark }) => {
  return (
    <Layout style={{ minHeight: "100vh", width: "100%" }}>
      <Layout>
        <Content style={{ padding: 0 }}>
          <Routes>
            <Route path="sign-in" element={<AuthLayoutPage />} />
            <Route
              path="/workspaces/:workspaceId/*"
              element={<WorkspacePages />}
            />
            <Route
              path="overview"
              element={<Navigate to="/workspaces" replace />}
            />
            <Route
              path="workspaces/*"
              element={
                <WorkspaceFlow onToggleTheme={onToggleTheme} isDark={isDark} />
              }
            />
            <Route path="*" element={<ProjectRedirect />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Router;
