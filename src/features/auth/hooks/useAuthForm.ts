import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const useAuthForm = () => {
  const navigate = useNavigate();

  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") || "").trim();
    const password = String(fields.get("password") || "");

    if (!EMAIL_REGEX.test(email)) {
      setError("email");
      return;
    }

    if (password.length < 8) {
      setError("password");
      return;
    }

    navigate("/workspaces");
  };

  return {
    state: {
      error,
    },
    functions: {
      setError,
      handleSubmit,
    },
  };
};
