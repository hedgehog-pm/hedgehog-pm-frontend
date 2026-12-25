import { Dropdown } from "antd";
import { MoreOutlined } from "@ant-design/icons";
import type { useProjectTime } from "../hooks/useProjectTimePage";
import { useProject } from "../../../model/context";
import { duration, formatDate } from "../../../model/format";
import Button from "../../../../../ui/atoms/button/Button";
import { useTranslation } from "react-i18next";

type Row = ReturnType<typeof useProjectTime>["state"]["rows"][number];

export const ProjectTimeItem = ({
  entry,
  edit,
  remove,
}: Row & { edit: () => void; remove: () => void }) => {
  const { t } = useTranslation();
  const { openTask } = useProject();

  return (
    <tr>
      <td className="projectTaskTitle">
        <small className="projectKey">{entry.task.key}</small>
        <button className="taskLink" onClick={() => openTask(entry.task.id)}>
          {entry.task.title}
        </button>
      </td>
      <td className="projectNumber">
        <strong>{duration(entry.time_spent_seconds)}</strong>
      </td>
      <td className="projectNumber">{formatDate(entry.started_at, true)}</td>
      <td>{entry.comment || "—"}</td>
      <td>
        <Dropdown
          trigger={["click"]}
          menu={{
            items: [
              { key: "edit", label: t("edit"), onClick: edit },
              {
                key: "delete",
                label: t("delete"),
                danger: true,
                onClick: remove,
              },
            ],
          }}
        >
          <Button
            variant="ghost"
            size="small"
            icon={<MoreOutlined />}
            aria-label={`${t("actionsForRecord")} ${entry.task.key}`}
          />
        </Dropdown>
      </td>
    </tr>
  );
};
