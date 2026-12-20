import { useEffect, useRef, useState } from "react";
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

const STEPS = [
  { title: "Basics", fields: ["title", "category", "description", "image"] },
  { title: "When & where", fields: ["city", "venue", "address", "date", "start", "end"] },
  { title: "Price & review", fields: ["price"] },
];

function makeId(title) {
  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "event"}-${Date.now()}`;
}

function rulesFor(values, editing) {
  return {
    title: [required],
    category: [required],
    description: [required],
    city: [required],
    venue: [required],
    address: [required],
    date: editing ? [required] : [required, notPast],
    start: [required],
    end: [required, endAfterStart(values.start)],
    price: [required, nonNegative],
  };
}

function firstError(errs) {
  const keys = Object.keys(errs);
  if (!keys.length) return null;
  const stepIndex = Math.min(
    ...keys.map((k) => STEPS.findIndex((s) => s.fields.includes(k))),
  );
  const field = STEPS[stepIndex].fields.find((k) => errs[k]);
  return { stepIndex, field };
}

export default function EventForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addEvent, updateEvent, getEvent, loading, error, retryEvents } = useEvents();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);
  const mounted = useRef(false);

  const existing = editing ? getEvent(id) : null;
  const last = STEPS.length - 1;

  useEffect(() => {
    if (!existing) return;
    const picked = {};
    for (const key in EMPTY) {
      picked[key] = existing[key] ?? EMPTY[key];
    }
    picked.price = String(existing.price ?? 0);
    setValues(picked);
  }, [existing?.id]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

if (editing && loading) return <p role="status" className="p-6">Loading event…</p>;
if (editing && error && !existing) {
  return (
    <div role="alert" className="mx-auto max-w-2xl p-6">
      <p className="mb-3 text-red-700 dark:text-red-300">{error}</p>
      <Button type="button" onClick={retryEvents}>Retry</Button>
    </div>
  );
}
if (editing && !existing) return <NotFound />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const checkFields = (fields) => {
    const all = rulesFor(values, editing);
    const subset = {};
    fields.forEach((k) => {
      if (all[k]) subset[k] = all[k];
    });
    return validate(values, subset);
  };

  const focusField = (name) =>
    setTimeout(() => document.getElementById(name)?.focus(), 0);

  const goNext = () => {
    const errs = checkFields(STEPS[step].fields);
    setErrors(errs);
    const bad = firstError(errs);
    if (bad) {
      focusField(bad.field);
      return;
    }
    setStep(step + 1);
  };

  const goBack = () => setStep(step - 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step < last) {
      goNext();
      return;
    }

    const errs = checkFields(Object.keys(rulesFor(values, editing)));
    setErrors(errs);
    const bad = firstError(errs);
    if (bad) {
      setStep(bad.stepIndex);
      focusField(bad.field);
      return;
    }

    const data = { ...values, price: Number(values.price) };

    if (editing) {
      updateEvent(id, data);
      navigate("/events/" + id);
    } else {
      const newId = makeId(values.title);
      addEvent({
        ...data,
        id: newId,
        status: data.price === 0 ? "free" : null,
        schedule: [],
        createdBy: user.email,
      });
      navigate("/events/" + newId);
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
  const categoryLabel = CATEGORIES.find((c) => c.value === values.category)?.label;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl mb-4">{editing ? "Edit event" : "Add event"}</h1>

      <ol className="mb-6 flex gap-2" aria-label="Form steps">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            aria-current={i === step ? "step" : undefined}
            className={`flex-1 rounded-lg border-2 px-3 py-2 text-sm font-bold ${
              i === step
                ? "border-brand bg-brand text-white dark:text-canvas"
                : i < step
                  ? "border-brand text-brand"
                  : "border-mist"
            }`}
          >
            {i + 1}. {s.title}
          </li>
        ))}
      </ol>

      <h2 ref={headingRef} tabIndex={-1} className="text-2xl mb-4 outline-none">
        Step {step + 1} of {STEPS.length}: {STEPS[step].title}
      </h2>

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
        {step === 0 && (
          <>
            <TextField label="Title" required {...f("title")} />
            <SelectField
              label="Category"
              required
              options={CATEGORIES}
              {...f("category")}
            />
            <TextField
              label="Description"
              as="textarea"
              rows="4"
              required
              {...f("description")}
            />
            <TextField label="Image URL (optional)" {...f("image")} />
          </>
        )}

        {step === 1 && (
          <>
            <TextField label="City" required {...f("city")} />
            <TextField label="Venue" required {...f("venue")} />
            <TextField label="Address" required {...f("address")} />
            <TextField label="Date" type="date" required {...f("date")} />
            <TextField label="Start time" type="time" required {...f("start")} />
            <TextField label="End time" type="time" required {...f("end")} />
          </>
        )}

        {step === 2 && (
          <>
            <TextField
              label="Price (0 = free)"
              type="number"
              min="0"
              required
              {...f("price")}
            />
            <dl className="mb-4 space-y-2 rounded-lg border border-mist p-4 text-sm">
              <div><dt className="font-bold">Title</dt><dd>{values.title}</dd></div>
              <div><dt className="font-bold">Category</dt><dd>{categoryLabel}</dd></div>
              <div><dt className="font-bold">Where</dt><dd>{values.venue}, {values.address}, {values.city}</dd></div>
              <div><dt className="font-bold">When</dt><dd>{values.date}, {values.start} – {values.end}</dd></div>
              <div><dt className="font-bold">Price</dt><dd>{Number(values.price) === 0 ? "Free" : `EGP ${values.price}`}</dd></div>
            </dl>
          </>
        )}

        <div className="flex gap-3">
          {step > 0 && (
            <Button type="button" variant="outline" onClick={goBack}>
              Back
            </Button>
          )}
          <Button type="submit" key={step < last ? "next" : "save"}>
            {step < last ? "Next" : editing ? "Save changes" : "Add event"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}