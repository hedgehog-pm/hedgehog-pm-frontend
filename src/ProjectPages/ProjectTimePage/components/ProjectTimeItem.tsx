import { Dropdown } from "antd";
import { MoreOutlined } from "@ant-design/icons";
import { useText } from "../../../features/workspaces/components/SectionUI";
import { duration, formatDate } from "../../../features/project/format";
import { useProject } from "../../../features/project/context";
import Button from "../../../ui/atoms/button/Button";
import type { useProjectTimePage } from "../hooks/useProjectTimePage";

type Row = ReturnType<typeof useProjectTimePage>["rows"][number];

export default function ProjectTimeItem({
  entry,
  edit,
  remove,
}: Row & { edit: () => void; remove: () => void }) {
  const l = useText();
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
              { key: "edit", label: l("Редактировать"), onClick: edit },
              {
                key: "delete",
                label: l("Удалить"),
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
            aria-label={l("Действия с записью") + " " + entry.task.key}
          />
        </Dropdown>
      </td>
    </tr>
  );
}
