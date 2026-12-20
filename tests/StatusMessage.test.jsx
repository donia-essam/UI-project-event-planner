import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import StatusMessage from '@app/components/ui/StatusMessage'
import StatCard from '@app/components/ui/StatCard'

describe('shared UI components', () => {
  it('shows a polite loading status', () => {
    render(<StatusMessage loading label="Loading events…" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading events…')
  })

  it('shows an error alert with a working retry button', async () => {
    const onRetry = vi.fn()
    render(<StatusMessage error="Network down" onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Network down')
    await userEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('renders nothing when idle', () => {
    const { container } = render(<StatusMessage />)
    expect(container).toBeEmptyDOMElement()
  })

  it('StatCard shows label, value and hint', () => {
    render(<StatCard label="Saved" value={3} hint="Bookmarked" icon="♡" />)
    expect(screen.getByText('Saved')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('Bookmarked')).toBeInTheDocument()
  })
})
