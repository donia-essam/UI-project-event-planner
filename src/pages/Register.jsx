import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { validate, required, email, password, match } from '../utils/validators'

const inputClass = (error) =>
  `mt-2 h-12 w-full rounded-lg border-2 bg-white px-4 text-plum dark:bg-sand ${error ? 'border-red-700 dark:border-red-300' : 'border-brand'}`

function FieldError({ id, message }) {
  return message ? <p id={id} className="mt-1 text-sm text-red-700 dark:text-red-300">{message}</p> : null
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '', terms: false })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setValues({ ...values, [name]: type === 'checkbox' ? checked : value })
    setErrors({ ...errors, [name]: '' })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate(values, {
      name: [required],
      email: [required, email],
      password: [required, password],
      confirm: [required, match(values.password)],
    })
    if (!values.terms) errs.terms = 'You must accept the terms'
    setErrors(errs)
    setFormError('')
    const first = Object.keys(errs)[0]
    if (first) {
      document.getElementById('register-' + first)?.focus()
      return
    }
    const result = register({ name: values.name, email: values.email, password: values.password })
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    navigate('/dashboard')
  }

  const messages = Object.values(errors).filter(Boolean)

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-8 sm:px-8 lg:grid-cols-2 lg:gap-24 lg:py-16">
      <section className="relative hidden min-h-[620px] flex-col overflow-hidden rounded-2xl bg-sand p-8 sm:p-10 lg:flex" aria-label="Welcome to EventPulse">
        <div className="flex justify-between text-xs font-bold tracking-wide text-brand"><span>YOUR CITY. YOUR PEOPLE.</span><span className="font-normal">EP / 26</span></div>
        <h2 className="mt-10 max-w-md font-display text-5xl leading-[1.05]">Good things happen together.</h2>
        <p className="mt-5 max-w-md text-lg">A place for the curious, the regulars, and the “let’s try something new” crowd.</p>
        <svg className="mt-8 h-32 w-64 text-brand" viewBox="0 0 260 130" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 30 70 14l60 16 60-16v86l-60 16-60-16-60 16z"/><path d="M70 14v86M130 30v86"/><path d="M24 98c24-14 44 4 62-14s30-8 44-22" strokeDasharray="2 7" strokeLinecap="round"/><path className="fill-canvas" d="M205 22c-14 0-24 10-24 23 0 17 24 40 24 40s24-23 24-40c0-13-10-23-24-23z"/><circle cx="205" cy="45" r="8"/>
        </svg>
        <div className="mt-auto border-t-2 border-dashed border-brand/70 pt-5"><p className="text-xs font-bold text-brand">ADMIT ONE, OR MORE</p><p className="mt-1">More moments. Less planning.</p></div>
      </section>

      <section className="flex flex-col justify-center lg:max-w-[480px]">
        <p className="text-xs font-bold tracking-wide text-brand">MAKE ROOM FOR MORE</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Join the neighborhood.</h1>
        <p className="mt-4">Discover local events. Build a plan of your own.</p>

        {messages.length > 0 && (
          <div role="alert" className="mt-6 rounded-lg border border-red-700 p-3 text-red-700 dark:border-red-300 dark:text-red-300">
            Please fix {messages.length} error{messages.length > 1 ? 's' : ''} below.
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="register-name" className="font-bold">Full name</label>
            <input id="register-name" name="name" type="text" autoComplete="name" value={values.name} onChange={handleChange}
              aria-invalid={!!errors.name} aria-describedby={errors.name ? 'register-name-err' : undefined}
              className={inputClass(errors.name)} />
            <FieldError id="register-name-err" message={errors.name} />
          </div>
          <div>
            <label htmlFor="register-email" className="font-bold">Email address</label>
            <input id="register-email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange}
              aria-invalid={!!errors.email} aria-describedby={errors.email ? 'register-email-err' : undefined}
              className={inputClass(errors.email)} />
            <FieldError id="register-email-err" message={errors.email} />
          </div>
          <div>
            <label htmlFor="register-password" className="font-bold">Password</label>
            <div className="relative">
              <input id="register-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password"
                value={values.password} onChange={handleChange}
                aria-invalid={!!errors.password} aria-describedby={errors.password ? 'register-password-err' : undefined}
                className={inputClass(errors.password) + ' pr-16'} />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-3 rounded px-2 py-1 text-sm font-bold text-brand">{showPassword ? 'Hide' : 'Show'}</button>
            </div>
            <p className="mt-2 text-sm">Use at least 8 characters and one number.</p>
            <FieldError id="register-password-err" message={errors.password} />
          </div>
          <div>
            <label htmlFor="register-confirm" className="font-bold">Confirm password</label>
            <input id="register-confirm" name="confirm" type={showPassword ? 'text' : 'password'} autoComplete="new-password"
              value={values.confirm} onChange={handleChange}
              aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? 'register-confirm-err' : undefined}
              className={inputClass(errors.confirm)} />
            <FieldError id="register-confirm-err" message={errors.confirm} />
          </div>
          <div>
            <label className="flex min-h-11 items-start gap-3">
              <input id="register-terms" type="checkbox" name="terms" checked={values.terms} onChange={handleChange}
                aria-invalid={!!errors.terms} aria-describedby={errors.terms ? 'register-terms-err' : undefined}
                className="mt-1 h-5 w-5 accent-brand" />
              <span>I agree to the Terms of Service and Privacy Policy.</span>
            </label>
            <FieldError id="register-terms-err" message={errors.terms} />
          </div>
          <p aria-live="polite" className="text-red-700 dark:text-red-300">{formError}</p>
          <button type="submit" className="h-12 w-full rounded-lg bg-brand font-bold text-white dark:text-canvas">Create account</button>
        </form>
        <p className="mt-6">Already part of the community? <Link to="/login" className="font-bold text-brand underline">Log in</Link></p>
      </section>
    </div>
  )
}