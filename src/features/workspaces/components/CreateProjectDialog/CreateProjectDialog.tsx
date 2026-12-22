import styles from "../../../project/Project.module.scss";
import { useRef, useState, type FormEvent } from "react";
import { Modal } from "antd";
import { useTranslation } from "react-i18next";
import { FormField } from "../../../../ui/molecules/formField/FormField";
import Button from "../../../../ui/atoms/button/Button";
import { createProject, TrackerError, type Project } from "../../model/tracker";

const CreateProjectDialog = ({
  space,
  close,
  created,
}: {
  space: string;
  close: () => void;
  created: (
    project: Project,
    notes: { description: string; visibility: string },
  ) => void;
}) => {
  const { t } = useTranslation();

  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;

    const form = new FormData(event.currentTarget);
    const key = String(form.get("key") ?? "").trim();
    const name = String(form.get("name") ?? "").trim();

    if (!/^[A-Z][A-Z0-9]+$/.test(key) || !name) {
      setError("ws.invalidProject");
      return;
    }
    
    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      created(await createProject(key, name), {
        description: String(form.get("description") ?? "").trim(),
        visibility: "",
      });
    } catch (cause) {
      setError(
        cause instanceof TrackerError && cause.statusCode === 409
          ? "ws.conflict"
          : "ws.createFailed",
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      centered
      rootClassName={styles.dialog}
      width={760}
      title={t("ws.create")}
      footer={null}
      onCancel={close}
      closable={!busy}
      keyboard={!busy}
      mask={{ closable: !busy }}
    >
      <form onSubmit={submit} className={styles.form}>
        <p className={styles.subtitle}>{space}</p>
        <FormField
          label={t("name")}
          name="name"
          autoFocus
          required
          disabled={busy}
        />
        <FormField
          label={t("ws.key")}
          name="key"
          placeholder="WEB"
          required
          disabled={busy}
        />
        <FormField
          label={t("description")}
          name="description"
          disabled={busy}
        />
        {error && <p role="alert">{t(error)}</p>}
        <Button variant="accent" htmlType="submit" loading={busy}>
          {t("ws.create")}
        </Button>
      </form>
    </Modal>
  );
};

export default CreateProjectDialog;
