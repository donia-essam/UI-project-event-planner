import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Register() {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-8 sm:px-8 lg:grid-cols-2 lg:gap-24 lg:py-16">
      <section className="relative hidden min-h-[620px] flex-col overflow-hidden rounded-2xl bg-sand p-8 sm:p-10 lg:flex" aria-label="Welcome to EventPulse">
        <div className="flex justify-between text-xs font-bold tracking-wide text-brand"><span>YOUR CITY. YOUR PEOPLE.</span><span className="font-normal">EP / 26</span></div>
        <h2 className="mt-10 max-w-md font-display text-5xl leading-[1.05]">Good things happen together.</h2>
        <p className="mt-5 max-w-md text-lg">A place for the curious, the regulars, and the “let’s try something new” crowd.</p>
        <svg className="mt-8 h-32 w-64" viewBox="0 0 260 130" fill="none" stroke="#3E4B8E" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 30 70 14l60 16 60-16v86l-60 16-60-16-60 16z"/><path d="M70 14v86M130 30v86"/><path d="M24 98c24-14 44 4 62-14s30-8 44-22" strokeDasharray="2 7" strokeLinecap="round"/><path d="M205 22c-14 0-24 10-24 23 0 17 24 40 24 40s24-23 24-40c0-13-10-23-24-23z" fill="#FFF4EB"/><circle cx="205" cy="45" r="8"/>
        </svg>
        <div className="mt-auto border-t-2 border-dashed border-brand/70 pt-5"><p className="text-xs font-bold text-brand">ADMIT ONE, OR MORE</p><p className="mt-1">More moments. Less planning.</p></div>
      </section>

      <section className="flex flex-col justify-center lg:max-w-[480px]">
        <p className="text-xs font-bold tracking-wide text-brand">MAKE ROOM FOR MORE</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Join the neighborhood.</h1>
        <p className="mt-4">Discover local events. Build a plan of your own.</p>
        <form className="mt-8 space-y-5" onSubmit={(event) => event.preventDefault()}>
          <div><label htmlFor="register-name" className="font-bold">Full name</label><input id="register-name" name="name" type="text" autoComplete="name" required className="mt-2 h-12 w-full rounded-lg border-2 border-brand bg-white px-4 text-plum" /></div>
          <div><label htmlFor="register-email" className="font-bold">Email address</label><input id="register-email" name="email" type="email" autoComplete="email" required className="mt-2 h-12 w-full rounded-lg border-2 border-brand bg-white px-4 text-plum" /></div>
          <div><label htmlFor="register-password" className="font-bold">Password</label><div className="relative"><input id="register-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required className="mt-2 h-12 w-full rounded-lg border-2 border-brand bg-white px-4 pr-16 text-plum" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-3 rounded px-2 py-1 text-sm font-bold text-brand">{showPassword ? 'Hide' : 'Show'}</button></div><p className="mt-2 text-sm">Use at least 8 characters.</p></div>
          <label className="flex min-h-11 items-start gap-3"><input type="checkbox" name="terms" required className="mt-1 h-5 w-5 accent-brand" /><span>I agree to the Terms of Service and Privacy Policy.</span></label>
          <button type="submit" className="h-12 w-full rounded-lg bg-brand font-bold text-canvas">Create account</button>
        </form>
        <p className="mt-6">Already part of the community? <Link to="/login" className="font-bold text-brand underline">Log in</Link></p>
      </section>
    </div>
  )
}
