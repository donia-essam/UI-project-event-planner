import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import ProtectedRoute from '@app/components/ProtectedRoute'
import { AuthProvider, useAuth } from '@app/context/AuthContext'
import { seedSession } from './helpers/renderWithProviders'

function Probe() {
  const { login, register } = useAuth()
  const bad = login('demo@eventpulse.com', 'wrong')
  const dupe = register({ name: 'X', email: 'DEMO@eventpulse.com', password: 'abcdefg1' })
  return <p data-testid="probe">{bad.error} | {dupe.error}</p>
}

const app = (
  <MemoryRouter initialEntries={['/dashboard']}>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/dashboard" element={<ProtectedRoute><p>Secret dashboard</p></ProtectedRoute>} />
      </Routes>
    </AuthProvider>
  </MemoryRouter>
)

describe('authentication guard', () => {
  it('redirects guests to /login', () => {
    render(app)
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('lets a signed-in user through', () => {
    seedSession()
    render(app)
    expect(screen.getByText('Secret dashboard')).toBeInTheDocument()
  })

  it('login rejects wrong passwords and register rejects duplicate emails', () => {
    render(<MemoryRouter><AuthProvider><Probe /></AuthProvider></MemoryRouter>)
    expect(screen.getByTestId('probe')).toHaveTextContent('Wrong email or password | An account with this email already exists')
  })
})
