import { useTranslation } from "react-i18next";
import { Button } from "../../../ui/atoms/button/Button";
import { FormField } from "../../../ui/molecules/formField/FormField";
import styles from "../styles/Auth.module.scss";
import { useAuthForm } from "../hooks/useAuthForm";

const AuthForm = () => {
  const { t } = useTranslation();
  const { state, functions } = useAuthForm();

  return (
    <>
      <h1>{t("welcome")}</h1>
      <p className={styles.hint}>
        Демонстрационный вход. Используйте тестовый email и пароль от 8
        символов.
      </p>
      <form
        className={styles.form}
        onSubmit={functions.handleSubmit}
        noValidate
        onChange={() => functions.setError("")}
      >
        <FormField
          name="email"
          label="Email"
          type="email"
          autoComplete="username"
          defaultValue="anna@example.com"
          required
          error={state.error === "email" ? t("emailError") : undefined}
        />
        <FormField
          name="password"
          label={t("password")}
          type="password"
          autoComplete="current-password"
          placeholder={t("minLength")}
          required
          error={state.error === "password" ? t("passwordError") : undefined}
        />
        <Button htmlType="submit" variant="accent">
          {t("login")}
        </Button>
      </form>
    </>
  );
};

export default AuthForm;
