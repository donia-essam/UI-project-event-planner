import { describe, expect, it } from 'vitest'
import {
  email, endAfterStart, match, nonNegative, notPast, password, required, validate,
} from '@app/utils/validators'

describe('validators', () => {
  it('required rejects empty and whitespace', () => {
    expect(required('')).not.toBe('')
    expect(required('   ')).not.toBe('')
    expect(required('ok')).toBe('')
  })

  it('email checks the basic shape', () => {
    expect(email('a@b.co')).toBe('')
    expect(email('not-an-email')).not.toBe('')
  })

  it('password needs 8 characters and a digit', () => {
    expect(password('short1')).toMatch(/8 characters/)
    expect(password('longpassword')).toMatch(/number/)
    expect(password('longpass1')).toBe('')
  })

  it('match compares with another value', () => {
    expect(match('abc')('abc')).toBe('')
    expect(match('abc')('abd')).toMatch(/do not match/)
  })

  it('endAfterStart, nonNegative and notPast', () => {
    expect(endAfterStart('10:00')('09:00')).not.toBe('')
    expect(endAfterStart('10:00')('11:00')).toBe('')
    expect(nonNegative(-1)).not.toBe('')
    expect(nonNegative(0)).toBe('')
    expect(notPast('2000-01-01')).not.toBe('')
    expect(notPast('2999-01-01')).toBe('')
  })

  it('validate returns only the first error per field', () => {
    const errors = validate({ name: '', mail: 'x' }, { name: [required], mail: [required, email] })
    expect(errors).toEqual({ name: 'This field is required', mail: 'Enter a valid email' })
  })
})
