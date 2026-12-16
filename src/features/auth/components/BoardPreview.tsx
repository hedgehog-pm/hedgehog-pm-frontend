import { useTranslation } from "react-i18next";
import check from "../../../assets/auth/check.svg";
import styles from "../styles/BoardPreview.module.scss";

const columns = [
  {
    label: "planned",
    tasks: [{ id: "101", title: "loginTask", initials: "АС" }],
  },
  {
    label: "progress",
    tasks: [
      { id: "102", title: "filterTask", initials: "ИП" },
      { id: "104", title: "keyboardTask", initials: "ДС" },
    ],
  },
  {
    label: "done",
    tasks: [{ id: "103", title: "rightsTask", initials: "МВ" }],
  },
];

const BoardPreview = () => {
  const { t } = useTranslation();
  
  return (
    <aside className={styles.panel} aria-label={t("preview")}>
      <div className={styles.pattern} aria-hidden="true">
        + + + + + + +<br />+ + + + + + +
      </div>
      <div className={styles.content}>
        <p className={styles.eyebrow}>{t("teamSpace")}</p>
        <h2>
          {t("headline1")}
          <br />
          {t("headline2")}
          <br />
          {t("headline3")}
        </h2>
        <p className={styles.intro}>
          {t("intro1")}
          <br />
          {t("intro2")}
        </p>
        <div className={styles.board}>
          <div className={styles.boardHeader}>
            <i />
            {t("relaunch")}
            <small>WEB</small>
          </div>
          <div className={styles.columns}>
            {columns.map((column) => (
              <section key={column.label}>
                <small>{t(column.label)}</small>
                {column.tasks.map((task) => (
                  <article key={task.id}>
                    {t(task.title)}
                    <div>
                      <span>WEB-{task.id}</span>
                      <b>{task.initials}</b>
                    </div>
                  </article>
                ))}
              </section>
            ))}
          </div>
          <footer>
            <img alt="" src={check} />
            {t("clearPlan")}
          </footer>
        </div>
        <p className={styles.caption}>{t("together")}</p>
      </div>
    </aside>
  );
};

export default BoardPreview;
