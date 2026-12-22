import { useRef, useState, type ReactNode } from "react";
import { Modal } from "antd";
import Button from "../../ui/atoms/button/Button";
import { useText } from "../workspaces/components/SectionUI";
import styles from "./Project.module.scss";

type Props = {
  title: string;
  subtitle?: string;
  submit: string;
  danger?: boolean;
  width?: number;
  close: () => void;
  onSave: (fields: FormData) => Promise<void>;
  children: ReactNode;
};
export function ProjectDialog({
  title,
  subtitle,
  submit,
  danger,
  width = 760,
  close,
  onSave,
  children,
}: Props) {
  const l = useText();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Modal
      open
      centered
      title={title}
      width={width}
      rootClassName={styles.dialog}
      footer={null}
      closable={!busy}
      keyboard={!busy}
      mask={{ closable: !busy }}
      onCancel={close}
    >
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      <form
        className={styles.form}
        onSubmit={async (e) => {
          e.preventDefault();
          if (lock.current) return;
          lock.current = true;
          setBusy(true);
          setError("");
          try {
            await onSave(new FormData(e.currentTarget));
            close();
          } catch (cause) {
            setError(cause instanceof Error ? cause.message : String(cause));
          } finally {
            lock.current = false;
            setBusy(false);
          }
        }}
      >
        <fieldset disabled={busy}>{children}</fieldset>
        {error && <p role="alert">{error}</p>}
        <div className={styles.actions}>
          <Button
            variant={danger ? "error" : "accent"}
            htmlType="submit"
            loading={busy}
          >
            {submit}
          </Button>
          <Button disabled={busy} onClick={close}>
            {l("Отмена")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
export function requiredText(fields: FormData, key: string, message: string) {
  const value = String(fields.get(key) ?? "").trim();
  if (!value) throw new Error(message);
  return value;
}
