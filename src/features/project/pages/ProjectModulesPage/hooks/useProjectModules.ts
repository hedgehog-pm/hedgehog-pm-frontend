import { useMemo, useState } from "react";
import { useProject } from "../../../model/context";
import { useText } from "../../../../workspaces/components/SectionUI";
import { pathFor, save } from "../../../model/api";
import { request, type Task } from "../../../../workspaces/model/tracker";
import { requiredText } from "../../../ProjectDialog";

export const useProjectModules = () => {
  const ctx = useProject();
  const l = useText();

  const [selectedId, setSelectedId] = useState<number>();
  const [editingId, setEditingId] = useState<number>();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);

  const activeModule = useMemo(
    () =>
      ctx.data.modules.find((m) => m.id === selectedId) ?? ctx.data.modules[0],
    [ctx.data.modules, selectedId],
  );

  const moduleTasks = useMemo(
    () => ctx.data.tasks.filter((t) => t.module_id === activeModule?.id),
    [ctx.data.tasks, activeModule?.id],
  );

  const candidateTasks = useMemo(
    () => ctx.data.tasks.filter((task) => task.module_id === null),
    [ctx.data.tasks],
  );

  const inProgressCount = useMemo(
    () =>
      moduleTasks.filter((task) =>
        ctx.data.statuses.some(
          (st) => st.id === task.status_id && st.category === "in_progress",
        ),
      ).length,
    [moduleTasks, ctx.data.statuses],
  );

  const editingModule = useMemo(
    () => ctx.data.modules.find((m) => m.id === editingId),
    [ctx.data.modules, editingId],
  );

  const isEditingModuleEmpty = useMemo(
    () =>
      editingModule
        ? !ctx.data.tasks.some((t) => t.module_id === editingModule.id)
        : false,
    [ctx.data.tasks, editingModule],
  );

  const handleAddExistingTask = async (fields: FormData) => {
    if (!activeModule) return;

    const url = `${pathFor(ctx.data.project.id)}/tasks/${Number(fields.get("task"))}`;
    const task = await request<Task>(url);

    if (task.module_id !== null) {
      throw new Error(l("Задача уже входит в модуль"));
    }

    const { title, description, priority_id, estimate_seconds, due_date } =
      task;
    await save(url, "PUT", {
      title,
      description,
      priority_id,
      estimate_seconds,
      due_date,
      module_id: activeModule.id,
    });

    ctx.refresh();
  };

  const handleSaveModule = async (fields: FormData) => {
    const url = `${pathFor(ctx.data.project.id)}/modules${editingModule ? `/${editingModule.id}` : ""}`;

    if (isDeleting) {
      await save(url, "DELETE");
    } else {
      await save(url, editingModule ? "PUT" : "POST", {
        name: requiredText(fields, "name", l("Введите название")),
      });
    }

    ctx.refresh();
  };

  const closeModuleDialog = () => {
    setEditingId(undefined);
    setIsDeleting(false);
  };

  return {
    state: {
      modules: ctx.data.modules,
      statuses: ctx.data.statuses,
      activeModule,
      moduleTasks,
      candidateTasks,
      inProgressCount,
      editingId,
      editingModule,
      isEditingModuleEmpty,
      isDeleting,
      isAddingTask,
    },
    functions: {
      selectModule: setSelectedId,
      openEditDialog: setEditingId,
      closeModuleDialog,
      setIsDeleting,
      setIsAddingTask,
      openTask: ctx.openTask,
      handleAddExistingTask,
      handleSaveModule,
    },
  };
};
