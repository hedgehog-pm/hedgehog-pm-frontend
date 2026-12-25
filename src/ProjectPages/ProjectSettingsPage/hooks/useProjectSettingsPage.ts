import { useState } from "react";
import { useProject } from "../../../features/project/model/context";
import { pathFor, save } from "../../../features/project/model/api";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface ProjectSettingsFormValues {
  name: string;
  description: string;
  visibility: "members_only" | "workspace" | "public";
}

export const useProjectSettingsPage = () => {
  const { t } = useTranslation();

  const ctx = useProject();
  const project = ctx.data.project;
  const notes = ctx.local.projectNotes?.[project.id];
  const [result, setResult] = useState("");

  const VISIBILITY_OPTIONS = [
    {
      value: "members_only",
      label: t("onlyParticipations"),
    },
    {
      value: "workspace",
      label: t("entireWorkspace"),
    },
    {
      value: "public",
      label: t("publicAccess"),
    },
  ];

  const methods = useForm<ProjectSettingsFormValues>({
    defaultValues: {
      name: project.name,
      description: notes?.description ?? "",
      visibility: (notes?.visibility ??
        "members_only") as ProjectSettingsFormValues["visibility"],
    },
  });

  const handleSaveProject: SubmitHandler<ProjectSettingsFormValues> = async (
    data,
  ) => {
    const name = data.name.trim();
    if (!name) {
      methods.setError("name", { message: t("spaceError") });
      return;
    }
    setResult("");
    try {
      await save(pathFor(project.id), "PUT", { name });
      ctx.update((d) => ({
        ...d,
        projectNotes: {
          ...d.projectNotes,
          [project.id]: {
            ...d.projectNotes?.[project.id],
            description: data.description,
            visibility: data.visibility,
          },
        },
      }));
      setResult(t("save") + " ✓");
      ctx.refresh();
    } catch (error) {
      setResult(String(error));
    }
  };

  return {
    state: {
      result,
      VISIBILITY_OPTIONS,
      methods,
    },
    functions: {
      handleSaveProject,
    },
  };
};
