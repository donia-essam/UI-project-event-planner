import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Profile from '@app/pages/Profile'
import { renderWithProviders, seedSession } from './helpers/renderWithProviders'

describe('Profile page', () => {
  it('shows the saved profile and activity summary', async () => {
    seedSession({
      saved: ['cairo-jazz-nights'], attending: ['zamalek-rooftop-jam'],
      purchases: [{ id: 'zamalek-rooftop-jam', amount: 250, date: '2026-12-01' }],
      profile: { name: 'Sama', homeCity: 'Giza', favoriteCategories: ['tech'] },
    })
    renderWithProviders(<Profile />)
    expect(await screen.findByLabelText('Name')).toHaveValue('Sama')
    expect(screen.getByLabelText('Home city')).toHaveValue('Giza')
    expect(screen.getByLabelText('Tech')).toBeChecked()
    expect(screen.getByText('$250')).toBeInTheDocument()
  })

  it('validates the name before saving', async () => {
    seedSession()
    renderWithProviders(<Profile />)
    const name = await screen.findByLabelText('Name')
    await userEvent.clear(name)
    await userEvent.click(screen.getByRole('button', { name: /save profile/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/enter your name/i)
  })

  it('saves changes to shared state and localStorage', async () => {
    seedSession()
    renderWithProviders(<Profile />)
    const name = await screen.findByLabelText('Name')
    await userEvent.clear(name)
    await userEvent.type(name, 'Sama Ahmed')
    await userEvent.selectOptions(screen.getByLabelText('Home city'), 'Alexandria')
    await userEvent.click(screen.getByLabelText('Music'))
    await userEvent.click(screen.getByRole('button', { name: /save profile/i }))

    expect(screen.getByRole('status')).toHaveTextContent(/profile has been saved/i)
    const stored = JSON.parse(localStorage.getItem('ep_user_demo@eventpulse.com'))
    expect(stored.profile).toEqual({ name: 'Sama Ahmed', homeCity: 'Alexandria', favoriteCategories: ['music'] })
  })

  it('remembers the dark theme choice', async () => {
    seedSession()
    renderWithProviders(<Profile />)
    await userEvent.click(await screen.findByRole('button', { name: 'Dark' }))
    expect(document.documentElement).toHaveClass('dark')
    expect(JSON.parse(localStorage.getItem('ep_theme'))).toBe('dark')
  })
})
