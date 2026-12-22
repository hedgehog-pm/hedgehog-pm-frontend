import {
  ClockCircleOutlined,
  FileTextOutlined,
  FolderOpenOutlined,
  InboxOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import styles from "./EmptyState.module.scss";

const icons = {
  folder: FolderOpenOutlined,
  tasks: InboxOutlined,
  search: SearchOutlined,
  time: ClockCircleOutlined,
  activity: FileTextOutlined,
};

export function EmptyState({
  title,
  hint,
  kind = "tasks",
  compact = false,
}: {
  title: string;
  hint?: string;
  kind?: keyof typeof icons;
  compact?: boolean;
}) {
  const Icon = icons[kind];
  return (
    <div className={styles.empty} data-compact={compact} role="status">
      <div className={styles.mark} aria-hidden="true">
        <Icon />
      </div>
      <strong>{title}</strong>
      {hint && <p>{hint}</p>}
    </div>
  );
}
