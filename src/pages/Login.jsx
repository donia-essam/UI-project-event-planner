import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { validate, required, email } from '../utils/validators'

const inputClass = (error) =>
  `mt-2 h-12 w-full rounded-lg border-2 bg-white px-4 text-plum dark:bg-sand ${error ? 'border-red-700 dark:border-red-300' : 'border-brand'}`

function FieldError({ id, message }) {
  return message ? <p id={id} className="mt-1 text-sm text-red-700 dark:text-red-300">{message}</p> : null
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues({ ...values, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate(values, {
      email: [required, email],
      password: [required],
    })
    setErrors(errs)
    setFormError('')
    const first = Object.keys(errs)[0]
    if (first) {
      document.getElementById('login-' + first)?.focus()
      return
    }
    const result = login(values.email, values.password)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    navigate(location.state?.from?.pathname || '/dashboard')
  }

  const messages = Object.values(errors).filter(Boolean)

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-8 sm:px-8 lg:grid-cols-2 lg:gap-24 lg:py-16">
      <section className="relative hidden min-h-[620px] flex-col overflow-hidden rounded-2xl bg-sand p-8 sm:p-10 lg:flex" aria-label="Welcome back to EventPulse">
        <div className="flex justify-between text-xs font-bold tracking-wide text-brand"><span>YOUR CITY. YOUR PEOPLE.</span><span className="font-normal">EP / 26</span></div>
        <h2 className="mt-10 max-w-md font-display text-5xl leading-[1.05]">Your next great plan starts here.</h2>
        <p className="mt-5 max-w-md text-lg">Find the events that feel like you. Keep your favorites and make a day of it.</p>
        <svg className="mt-8 h-32 w-64 text-brand" viewBox="0 0 260 130" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 30 70 14l60 16 60-16v86l-60 16-60-16-60 16z"/><path d="M70 14v86M130 30v86"/><path d="M24 98c24-14 44 4 62-14s30-8 44-22" strokeDasharray="2 7" strokeLinecap="round"/><path className="fill-canvas" d="M205 22c-14 0-24 10-24 23 0 17 24 40 24 40s24-23 24-40c0-13-10-23-24-23z"/><circle cx="205" cy="45" r="8"/>
        </svg>
        <div className="mt-auto border-t-2 border-dashed border-brand/70 pt-5"><p className="text-xs font-bold text-brand">ADMIT ONE, OR MORE</p><p className="mt-1">More moments. Less planning.</p></div>
      </section>

      <section className="flex flex-col justify-center lg:max-w-[480px]">
        <p className="text-xs font-bold tracking-wide text-brand">WELCOME BACK</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Good to see you.</h1>
        <p className="mt-4">Your saved events and next adventures await.</p>

        {messages.length > 0 && (
          <div role="alert" className="mt-6 rounded-lg border border-red-700 p-3 text-red-700 dark:border-red-300 dark:text-red-300">
            Please fix {messages.length} error{messages.length > 1 ? 's' : ''} below.
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="login-email" className="font-bold">Email address</label>
            <input id="login-email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange}
              aria-invalid={!!errors.email} aria-describedby={errors.email ? 'login-email-err' : undefined}
              className={inputClass(errors.email)} />
            <FieldError id="login-email-err" message={errors.email} />
          </div>
          <div>
            <label htmlFor="login-password" className="font-bold">Password</label>
            <div className="relative">
              <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                value={values.password} onChange={handleChange}
                aria-invalid={!!errors.password} aria-describedby={errors.password ? 'login-password-err' : undefined}
                className={inputClass(errors.password) + ' pr-16'} />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-3 rounded px-2 py-1 text-sm font-bold text-brand">{showPassword ? 'Hide' : 'Show'}</button>
            </div>
            <FieldError id="login-password-err" message={errors.password} />
          </div>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="remember" className="h-5 w-5 accent-brand" />Remember me</label>
          <p aria-live="polite" className="text-red-700 dark:text-red-300">{formError}</p>
          <button type="submit" className="h-12 w-full rounded-lg bg-brand font-bold text-white dark:text-canvas">Log in</button>
        </form>
        <p className="mt-6">New to EventPulse? <Link to="/register" className="font-bold text-brand underline">Create an account</Link></p>
        <p className="mt-8 border-t-2 border-dashed border-brand/70 pt-4 text-sm text-brand lg:hidden">Your city. Your people. Your next plan.</p>
      </section>
    </div>
  )
}