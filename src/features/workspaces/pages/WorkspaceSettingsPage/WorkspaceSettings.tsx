import { useState } from "react";
import { Input, Modal } from "antd";
import { Link } from "react-router";
import Button from "../../../../ui/atoms/button/Button";
import { useText } from "../../components/SectionUI";
import type { Workspace } from "../WorkspaceFlowPage/WorkspaceFlow";
import styles from "./WorkspaceOverview.module.scss";

export type WorkspaceActions = {
  save: (space: Workspace) => void;
  remove: (id: string) => void;
};

export function WorkspaceSettings({
  space,
  save,
  remove,
}: WorkspaceActions & { space: Workspace }) {
  const l = useText();
  const [name, setName] = useState(space.name);
  const [description, setDescription] = useState(space.description);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const base = "/workspaces/" + space.id;

  return (
    <>
      <div className={styles.heading}>
        <div>
          <h1>{l("Настройки пространства")}</h1>
          <p>{l("Название, описание и параметры рабочего пространства")}</p>
        </div>
        <Button
          form="workspace-settings"
          htmlType="submit"
          variant="accent"
          disabled={!name.trim()}
        >
          {l("Сохранить")}
        </Button>
      </div>
      <div className={styles.panel}>
        <form
          id="workspace-settings"
          className={styles.form}
          onChange={() => setSaved(false)}
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) {
              save({
                ...space,
                name: name.trim(),
                description: description.trim(),
              });
              setName(name.trim());
              setSaved(true);
            }
          }}
        >
          <label>
            {l("Название")}
            <Input
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            {l("Описание")}
            <Input.TextArea
              maxLength={400}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          {saved && <span role="status">{l("Изменения сохранены")}</span>}
        </form>
        <nav className={styles.tabs}>
          <Link to={base + "/roles"}>{l("Роли и разрешения")}</Link>
          <Link to={base + "/invitations"}>
            {l("Управление приглашениями")}
          </Link>
        </nav>
      </div>
      <aside className={styles.danger}>
        <strong>{l("Удаление рабочего пространства")}</strong>
        <p>
          {l(
            "Будут удалены настройки и данные этого пространства в браузере. Проекты Tracker сохранятся.",
          )}
        </p>
        <Button variant="error" onClick={() => setDeleting(true)}>
          {l("Удалить пространство")}
        </Button>
      </aside>
      <Modal
        open={deleting}
        title={l("Удалить пространство")}
        okText={l("Удалить")}
        cancelText={l("Отмена")}
        okButtonProps={{ danger: true }}
        onOk={() => remove(space.id)}
        onCancel={() => setDeleting(false)}
      >
        <p>{space.name}</p>
      </Modal>
    </>
  );
}
