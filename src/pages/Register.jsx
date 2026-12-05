import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TextField from "../components/ui/TextField";
import Button from "../components/ui/Button";
import {
  validate,
  required,
  email,
  password,
  match,
} from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    terms: false,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues({ ...values, [name]: type === "checkbox" ? checked : value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(values, {
      name: [required],
      email: [required, email],
      password: [required, password],
      confirm: [required, match(values.password)],
    });
    if (!values.terms) errs.terms = "You must accept the terms";
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    const result = register({
      name: values.name,
      email: values.email,
      password: values.password,
    });
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    navigate("/dashboard");
  };

  const messages = Object.values(errors).filter(Boolean);

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-3xl mb-4">Create account</h1>
      {messages.length > 0 && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-700 dark:border-red-300 p-3 text-red-700 dark:text-red-300"
        >
          Please fix {messages.length} error{messages.length > 1 ? "s" : ""}{" "}
          below.
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <TextField
          id="name"
          name="name"
          label="Name"
          required
          value={values.name}
          onChange={handleChange}
          error={errors.name}
        />
        <TextField
          id="email"
          name="email"
          label="Email"
          type="email"
          required
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />
        <TextField
          id="password"
          name="password"
          label="Password"
          type="password"
          required
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        <TextField
          id="confirm"
          name="confirm"
          label="Confirm password"
          type="password"
          required
          value={values.confirm}
          onChange={handleChange}
          error={errors.confirm}
        />
        <div className="mb-4">
          <label className="flex gap-2 items-center">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              checked={values.terms}
              onChange={handleChange}
              aria-invalid={!!errors.terms}
              aria-describedby={errors.terms ? "terms-err" : undefined}
            />
            I accept the terms
          </label>
          {errors.terms && (
            <p
              id="terms-err"
              className="text-sm text-red-700 dark:text-red-300 mt-1"
            >
              {errors.terms}
            </p>
          )}
        </div>
        <p aria-live="polite" className="text-red-700 dark:text-red-300 mb-3">
          {formError}
        </p>
        <Button type="submit">Register</Button>
      </form>
      <p className="mt-4">
        Already have an account?{" "}
        <Link to="/login" className="underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
