import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TextField from "../components/ui/TextField";
import Button from "../components/ui/Button";
import { validate, required, email } from "../utils/validators";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(values, {
      email: [required, email],
      password: [required],
    });
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    const result = login(values.email, values.password);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    navigate(location.state?.from?.pathname || "/dashboard");
  };

  const messages = Object.values(errors).filter(Boolean);

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-3xl mb-4">Log in</h1>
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
        <p aria-live="polite" className="text-red-700 dark:text-red-300 mb-3">
          {formError}
        </p>
        <Button type="submit">Log in</Button>
      </form>
      <p className="mt-4">
        No account?{" "}
        <Link to="/register" className="underline">
          Register
        </Link>
      </p>
    </div>
  );
}
