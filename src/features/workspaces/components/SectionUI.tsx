import { EmptyState } from "./EmptyState/EmptyState";
import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import Button from "../../../ui/atoms/button/Button";
import styles from "../pages/WorkspaceOverviewPage/WorkspaceOverview.module.scss";

export function useText() {
  const { t } = useTranslation("workspace");
  return (label: string) =>
    label && t(label, { defaultValue: label, keySeparator: false });
}

export function Heading({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className={styles.heading}>
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action && (
        <Button variant="accent" onClick={onAction}>
          {action}
        </Button>
      )}
    </div>
  );
}

export function DataTable({
  headers,
  children,
  empty,
  emptyKind,
}: {
  headers: string[];
  children: ReactNode;
  empty?: string;
  emptyKind?: Parameters<typeof EmptyState>[0]["kind"];
}) {
  return (
    <div className={styles.scroll}>
      <table>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children}
          {empty && (
            <tr>
              <td colSpan={headers.length}>
                <EmptyState kind={emptyKind} title={empty} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function matches(query: string, ...values: string[]) {
  return values
    .join(" ")
    .toLocaleLowerCase()
    .includes(query.trim().toLocaleLowerCase());
}
