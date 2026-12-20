import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLocalStorage } from '@app/hooks/useLocalStorage'

describe('useLocalStorage', () => {
  it('uses the initial value and persists updates', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'light'))
    expect(result.current[0]).toBe('light')
    act(() => result.current[1]('dark'))
    expect(result.current[0]).toBe('dark')
    expect(JSON.parse(localStorage.getItem('k'))).toBe('dark')
  })

  it('reads an existing value and supports updater functions', () => {
    localStorage.setItem('count', '5')
    const { result } = renderHook(() => useLocalStorage('count', 0))
    expect(result.current[0]).toBe(5)
    act(() => result.current[1]((value) => value + 1))
    expect(result.current[0]).toBe(6)
  })

  it('falls back to the initial value when stored JSON is invalid', () => {
    localStorage.setItem('broken', '{not json')
    const { result } = renderHook(() => useLocalStorage('broken', 'safe'))
    expect(result.current[0]).toBe('safe')
  })

  it('switches value when the key changes (different user)', () => {
    localStorage.setItem('u1', '"one"')
    localStorage.setItem('u2', '"two"')
    const { result, rerender } = renderHook(({ k }) => useLocalStorage(k, 'x'), { initialProps: { k: 'u1' } })
    expect(result.current[0]).toBe('one')
    rerender({ k: 'u2' })
    expect(result.current[0]).toBe('two')
  })
})
