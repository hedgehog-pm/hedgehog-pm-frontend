import { createContext, useContext } from "react";
import type { ProjectData } from "./api";
import type {
  WorkspaceData,
  UpdateData,
} from "../../workspaces/model/workspaceData";

type Context = {
  data: ProjectData;
  local: WorkspaceData;
  update: UpdateData;
  base: string;
  workspace: string;
  query: string;
  refresh: () => void;
  createTask: () => void;
  openTask: (id: number) => void;
  editTask: (id: number) => void;
  logTime: (id?: number) => void;
};

export const ProjectContext = createContext<Context | null>(null);

export function useProject() {
  const ctx = useContext(ProjectContext);

  if (!ctx) throw new Error("Project page requires a selected project");

  return ctx;
}
