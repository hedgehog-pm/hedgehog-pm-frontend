import { Navigate, useLocation } from "react-router";

export const recentProjectKey = "hedgehog.recentProject";

const oldTabs: Record<string, string> = {
  "/board": "board",
  "/list": "list",
  "/modules": "modules",
  "/wiki": "wiki",
  "/time": "time",
  "/members": "members",
  "/project_settings": "settings",
};

export function ProjectRedirect() {
  const { pathname } = useLocation();
  const tab = oldTabs[pathname];

  if (!tab) return <Navigate to="/workspaces" replace />;

  const stored = sessionStorage.getItem(recentProjectKey) ?? "";

  if (/^\/workspaces\/[^/]+\/projects\/[1-9][0-9]*$/.test(stored)) {
    return <Navigate to={stored + "/" + tab} replace />;
  }
  
  return <Navigate to={"/workspaces/studio/projects?tab=" + tab} replace />;
}
