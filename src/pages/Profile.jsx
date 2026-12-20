import { useEffect, useState } from 'react'
import StatCard from '../components/ui/StatCard'
import StatusMessage from '../components/ui/StatusMessage'
import { useEvents } from '../context/EventsContext'
import { CATEGORIES } from '../utils/format'
import { totalSpent as sumPurchases } from '../utils/dashboardStats'
import { required, validate } from '../utils/validators'
import { useLocalStorage } from '../hooks/useLocalStorage'

const CITIES = ['Cairo', 'Giza', 'Alexandria', 'Mansoura', 'Other']

export default function Profile() {
  const { saved, attending, purchases, profile, updateProfile, user, loading, error: eventsError, retryEvents } = useEvents()
  const [name, setName] = useState(profile.name || user?.name || '')
  const [homeCity, setHomeCity] = useState(profile.homeCity || 'Cairo')
  const [favoriteCategories, setFavoriteCategories] = useState(profile.favoriteCategories || [])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [theme, setTheme] = useLocalStorage('ep_theme', 'light')

  // If the stored profile changes (for example after switching accounts), refresh the form.
  useEffect(() => {
    setName(profile.name || user?.name || '')
    setHomeCity(profile.homeCity || 'Cairo')
    setFavoriteCategories(profile.favoriteCategories || [])
  }, [profile, user])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  function toggleCategory(categoryId) {
    setFavoriteCategories((previous) => previous.includes(categoryId)
      ? previous.filter((item) => item !== categoryId)
      : [...previous, categoryId])
  }

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    const errors = validate({ name }, { name: [required] })
    if (errors.name) {
      setError('Please enter your name.')
      return
    }
    setError('')
    updateProfile({ name: name.trim(), homeCity, favoriteCategories })
    setMessage('Your profile has been saved.')
  }

  const totalSpent = sumPurchases(purchases)

  if (eventsError) return <StatusMessage error={eventsError} onRetry={retryEvents} />
  if (loading) return <StatusMessage loading label="Loading your profile…" />

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
      <p className="font-bold uppercase tracking-widest text-brand">Your account</p>
      <h1 className="mt-2 font-display text-4xl text-plum dark:text-slate-100">Profile & settings</h1>
      <p className="mt-2 opacity-75">Manage your details and how EventPulse looks.</p>

      <section className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="Your activity summary">
        <StatCard label="Saved" value={saved.length} hint="Bookmarked events" icon="♡" />
        <StatCard label="Attending" value={attending.length} hint="Events on your list" icon="🎟️" />
        <StatCard label="Spent" value={`$${totalSpent}`} hint="Paid event total" icon="💳" />
      </section>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-2xl border-2 border-brand bg-white p-6 dark:bg-slate-900 dark:text-slate-100">
        <div>
          <h2 className="font-display text-2xl">Personal information</h2>
          <p className="mt-1 text-sm opacity-70">These details help personalize your event experience.</p>
        </div>

        <div>
          <label htmlFor="profile-name" className="mb-2 block font-bold">Name</label>
          <input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-lg border-2 border-mist bg-white px-4 py-3 text-plum" placeholder="Enter your name" />
        </div>

        <div>
          <label htmlFor="profile-city" className="mb-2 block font-bold">Home city</label>
          <select id="profile-city" value={homeCity} onChange={(event) => setHomeCity(event.target.value)} className="w-full rounded-lg border-2 border-mist bg-white px-4 py-3 text-plum">
            {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>

        <fieldset>
          <legend className="font-bold">Favourite categories</legend>
          <p className="mt-1 text-sm opacity-70">Choose any categories you enjoy.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {CATEGORIES.map((category) => <label key={category.id} className="flex items-center gap-3 rounded-lg border border-mist p-3"><input type="checkbox" checked={favoriteCategories.includes(category.id)} onChange={() => toggleCategory(category.id)} className="h-4 w-4 accent-brand" />{category.label}</label>)}
          </div>
        </fieldset>

        {error && <p className="text-sm font-bold text-red-700" role="alert">{error}</p>}
        {message && <p className="text-sm font-bold text-green-700" role="status" aria-live="polite">{message}</p>}
        <button type="submit" className="rounded-lg bg-brand px-6 py-3 font-bold text-canvas">Save profile</button>
      </form>

      <section className="mt-8 rounded-2xl border-2 border-brand bg-white p-6 dark:bg-slate-900 dark:text-slate-100">
        <h2 className="font-display text-2xl">Appearance</h2>
        <p className="mt-1 text-sm opacity-70">Your choice is saved on this device.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => setTheme('light')} aria-pressed={theme === 'light'} className={`rounded-lg border-2 px-5 py-3 font-bold ${theme === 'light' ? 'border-brand bg-brand text-canvas' : 'border-mist'}`}>Light</button>
          <button type="button" onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'} className={`rounded-lg border-2 px-5 py-3 font-bold ${theme === 'dark' ? 'border-brand bg-brand text-canvas' : 'border-mist'}`}>Dark</button>
        </div>
      </section>
    </div>
  )
}
