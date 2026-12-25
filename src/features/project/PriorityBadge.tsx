import { useTrackerLabel } from "../workspaces/trackerLabel";
import styles from "./PriorityBadge.module.scss";

export function PriorityBadge({ name }: { name?: string }) {
  const label = useTrackerLabel();
  if (!name || name === "—") return <>—</>;
  return (
    <span className={styles.priority} data-priority={name.toLowerCase()}>
      {label(name)}
    </span>
  );
}
