import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { pages, type Option } from "../../../../workspaces/model/tracker";
import { useText } from "../../../../workspaces/components/SectionUI";
import { useProject } from "../../../model/context";
import { pathFor, save } from "../../../model/api";
import { useLoad } from "../../../hooks/useLoad";
import { requiredText } from "../../../ProjectDialog";

export const useBoards = () => {
  const { data } = useProject();
  const l = useText();
  const url = `${pathFor(data.project.id)}/boards`;

  const list = useLoad(useCallback((s) => pages<Option>(url, s), [url]));
  const [params, setParams] = useSearchParams();
  const [isCreating, setIsCreating] = useState(false);

  const chosenId = Number(params.get("board"));

  const activeBoardId = useMemo(
    () => list.value?.find((b) => b.id === chosenId)?.id ?? list.value?.[0]?.id,
    [list.value, chosenId],
  );

  const selectBoard = useCallback(
    (id: number) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set("board", String(id));
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const createBoard = async (formData: FormData) => {
    const board = await save<Option>(url, "POST", {
      name: requiredText(formData, "name", l("Введите название")),
    });
    selectBoard(board.id);
    list.refresh();
    setIsCreating(false);
  };

  return {
    state: {
      boards: list.value ?? [],
      activeBoardId,
      isPending: list.pending && !list.value,
      error: list.error,
      isCreating,
    },
    functions: {
      selectBoard,
      setIsCreating,
      createBoard,
      refreshBoards: list.refresh,
    },
  };
};
