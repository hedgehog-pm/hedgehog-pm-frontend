import type React from "react";
import { Navigate, Route, Routes } from "react-router";
import SideMenu from "../Menu/SideMenu";
import ProjectSettingsPage from "../ProjectPages/ProjectSettingsPage/ProjectSettingsPage";
import { Layout } from "antd";
import ProjectMembersPage from "../ProjectPages/ProjectMembersPage/ProjectMembersPage";
import ProjectWikiPage from "../ProjectPages/ProjectWikiPage/ProjectWikiPage";
import ProjectModulesPage from "../ProjectPages/ProjectModulesPage/ProjectModulesPage";
import ProjectDetailPage from "../ProjectPages/ProjectDetailPage/ProjectDetailPage";
import ProjectTasksPage from "../ProjectPages/ProjectTasksPage/ProjectTasksPage";
import ProjectTimePage from "../ProjectPages/ProjectTimePage/ProjectTimePage";
import ProjectTaskBoardPage from "../ProjectPages/ProjectTaskBoardPage/ProjectTaskBoardPage";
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
      {/*<SideMenu onToggleTheme={onToggleTheme} isDark={isDark} />*/}
      <Layout>
        <Content style={{ padding: 0 }}>
          <Routes>
            <Route path="sign-in" element={<AuthLayoutPage />} />
            <Route path="/project_settings" element={<ProjectSettingsPage />} />
            <Route path="/members" element={<ProjectMembersPage />} />
            <Route path="/wiki" element={<ProjectWikiPage />} />
            <Route path="/list" element={<ProjectTasksPage />} />
            <Route path="/modules" element={<ProjectModulesPage />} />
            <Route path="/overview" element={<ProjectDetailPage />} />
            <Route path="/board" element={<ProjectTaskBoardPage />} />
            <Route path="/time" element={<ProjectTimePage />} />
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
