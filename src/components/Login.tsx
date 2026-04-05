import React, { useEffect, useState } from "react";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import AuthService from "../services/auth.service";
import type { IAuth, IUser } from "../types/user.type";

interface Props {
  closeModal: () => void;
  switchToSignup: () => void;
  onLoginSuccess: (user: IUser & IAuth) => void;
}

interface FormValues {
  username: string;
  password: string;
}

const Login: React.FC<Props> = ({
  closeModal,
  switchToSignup,
  onLoginSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const initialValues: FormValues = { username: "", password: "" };

  const validationSchema = Yup.object().shape({
    username: Yup.string().required("This field is required!"),
    password: Yup.string().required("This field is required!"),
  });

  const handleLogin = async (values: FormValues) => {
    setError("");
    setLoading(true);
    try {
      const authUser = await AuthService.login(
        values.username,
        values.password,
      );
      onLoginSuccess(authUser);
    } catch {
      setError("Username or password is wrong");
    }
    setLoading(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeModal]);

  return (
    <span className="modal" onClick={closeModal}>
      <a className="modal__container" onClick={(e) => e.stopPropagation()}>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleLogin}
        >
          <Form>
            <h1>Sign In</h1>

            <label htmlFor="username">
              <b>Username</b>
            </label>
            <Field
              type="text"
              data-cy="login"
              id="username"
              name="username"
              placeholder="Enter username"
              required
            />
            <ErrorMessage
              name="username"
              component="div"
              className="modal__error"
            />

            <label htmlFor="password">
              <b>Password</b>
            </label>
            <Field
              type="password"
              data-cy="password"
              id="password"
              name="password"
              placeholder="Enter Password"
              required
            />
            <ErrorMessage
              name="password"
              component="div"
              className="modal__error"
            />
            {error && <span className="modal__error">{error}</span>}
            <button
              type="submit"
              data-cy="loginSubmit"
              disabled={loading}
              className="modal__button"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <p className="modal__text">
              Don’t have an account?{" "}
              <span onClick={switchToSignup}>Create one</span>
            </p>
          </Form>
        </Formik>
      </a>
    </span>
  );
};

export default Login;
