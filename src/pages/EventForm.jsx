import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import TextField from "../components/ui/TextField";
import SelectField from "../components/ui/SelectField";
import Button from "../components/ui/Button";
import NotFound from "./NotFound";
import {
  validate,
  required,
  endAfterStart,
  nonNegative,
  notPast,
} from "../utils/validators";

const EMPTY = {
  title: "",
  category: "",
  city: "",
  venue: "",
  address: "",
  date: "",
  start: "",
  end: "",
  price: "0",
  description: "",
  image: "",
};

const CATEGORIES = [
  { value: "music", label: "Music" },
  { value: "tech", label: "Tech" },
  { value: "sports", label: "Sports" },
  { value: "arts", label: "Arts" },
  { value: "food", label: "Food" },
];

export default function EventForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addEvent, updateEvent, getEvent, loading } = useEvents();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  const existing = editing ? getEvent(id) : null;

  useEffect(() => {
    if (!existing) return;
    const picked = {};
    for (const key in EMPTY) {
      picked[key] = existing[key] ?? EMPTY[key];
    }
    picked.price = String(existing.price ?? 0);
    setValues(picked);
  }, [existing?.id]);

  if (editing && loading) return <p className="p-6">Loading...</p>;
  if (editing && !existing) return <NotFound />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(values, {
      title: [required],
      category: [required],
      city: [required],
      venue: [required],
      address: [required],
      date: editing ? [required] : [required, notPast],
      start: [required],
      end: [required, endAfterStart(values.start)],
      price: [required, nonNegative],
      description: [required],
    });
    setErrors(errs);

    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    const data = { ...values, price: Number(values.price) };

    setSaving(true);
    setSubmitError("");
    try {
      if (editing) {
        await updateEvent(id, data);
        navigate("/events/" + id);
      } else {
        const created = await addEvent({
          ...data,
          status: data.price === 0 ? "free" : null,
          schedule: [],
          createdBy: user.email,
        });
        navigate("/events/" + created.id);
      }
    } catch (err) {
      setSubmitError(err.message || "Could not save the event. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const messages = Object.values(errors).filter(Boolean);
  const f = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    error: errors[name],
  });

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl mb-4">{editing ? "Edit event" : "Add event"}</h1>
      {messages.length > 0 && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-700 dark:border-red-300 p-3 text-red-700 dark:text-red-300"
        >
          <p className="font-bold">Please fix these:</p>
          <ul className="list-disc pl-5">
            {messages.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        {submitError && <p role="alert" className="mb-3 text-red-700">{submitError}</p>}
        <TextField label="Title" required {...f("title")} />
        <SelectField
          label="Category"
          required
          options={CATEGORIES}
          {...f("category")}
        />
        <TextField label="City" required {...f("city")} />
        <TextField label="Venue" required {...f("venue")} />
        <TextField label="Address" required {...f("address")} />
        <TextField label="Date" type="date" required {...f("date")} />
        <TextField label="Start time" type="time" required {...f("start")} />
        <TextField label="End time" type="time" required {...f("end")} />
        <TextField
          label="Price (0 = free)"
          type="number"
          min="0"
          required
          {...f("price")}
        />
        <TextField
          label="Description"
          as="textarea"
          rows="4"
          required
          {...f("description")}
        />
        <TextField label="Image URL (optional)" {...f("image")} />
        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : editing ? "Save changes" : "Add event"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
