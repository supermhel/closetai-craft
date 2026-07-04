/**
 * Friendly auth error messages.
 *
 * Login/signup must show specific, human messages ("Incorrect email or
 * password", "No account found") instead of dumping the raw Firebase string
 * ("Firebase: Error (auth/wrong-password).") to a toast.
 *
 * See the README.
 */
import { describe, it, expect } from 'vitest'
import { mapAuthError } from './authErrors'

// Minimal stand-in for Firebase's error shape (it carries a `.code`).
function fbError(code: string) {
  return { code, message: `Firebase: Error (${code}).`, name: 'FirebaseError' }
}

describe('mapAuthError', () => {
  it('maps wrong-password to a specific message', () => {
    expect(mapAuthError(fbError('auth/wrong-password'))).toMatch(/incorrect/i)
  })

  it('maps user-not-found to a "no account" message', () => {
    expect(mapAuthError(fbError('auth/user-not-found'))).toMatch(/no account/i)
  })

  it('maps invalid-credential to a combined credentials message', () => {
    // Modern Firebase collapses wrong-password/user-not-found into this code.
    expect(mapAuthError(fbError('auth/invalid-credential'))).toMatch(/incorrect|credential/i)
  })

  it('maps invalid-email', () => {
    expect(mapAuthError(fbError('auth/invalid-email'))).toMatch(/email/i)
  })

  it('maps email-already-in-use', () => {
    expect(mapAuthError(fbError('auth/email-already-in-use'))).toMatch(/already/i)
  })

  it('maps weak-password to the 6-character rule', () => {
    expect(mapAuthError(fbError('auth/weak-password'))).toMatch(/6 characters/i)
  })

  it('maps too-many-requests', () => {
    expect(mapAuthError(fbError('auth/too-many-requests'))).toMatch(/too many/i)
  })

  it('maps popup-closed-by-user to a cancelled message', () => {
    expect(mapAuthError(fbError('auth/popup-closed-by-user'))).toMatch(/cancel/i)
  })

  it('never leaks the raw "Firebase:" prefix for a known code', () => {
    expect(mapAuthError(fbError('auth/wrong-password'))).not.toMatch(/Firebase:/)
  })

  it('surfaces the specific rules for password-does-not-meet-requirements', () => {
    const err = {
      code: 'auth/password-does-not-meet-requirements',
      message:
        'Firebase: Missing password requirements: [Password must contain an upper case character, Password must contain a numeric character] (auth/password-does-not-meet-requirements).',
      name: 'FirebaseError',
    }
    const msg = mapAuthError(err)
    expect(msg).toMatch(/upper case/i)
    expect(msg).toMatch(/numeric/i)
    expect(msg).not.toMatch(/Firebase:/)
  })

  it('falls back to a friendly message when password-policy details are absent', () => {
    expect(mapAuthError(fbError('auth/password-does-not-meet-requirements'))).toMatch(
      /doesn’t meet the requirements/i,
    )
  })

  it('maps unauthorized-domain and operation-not-allowed', () => {
    expect(mapAuthError(fbError('auth/unauthorized-domain'))).toMatch(/not allowed/i)
    expect(mapAuthError(fbError('auth/operation-not-allowed'))).toMatch(/disabled/i)
  })

  it('maps Firestore permission-denied after a successful sign-in', () => {
    expect(mapAuthError(fbError('permission-denied'))).toMatch(/profile/i)
  })

  it('returns a friendly generic fallback for unknown codes', () => {
    const msg = mapAuthError(fbError('auth/some-future-code'))
    expect(msg).toMatch(/something went wrong/i)
    expect(msg).not.toMatch(/Firebase:/)
  })

  it('handles non-Firebase errors without throwing', () => {
    expect(mapAuthError(new Error('boom'))).toMatch(/something went wrong/i)
    expect(mapAuthError(undefined)).toMatch(/something went wrong/i)
    expect(mapAuthError('a string')).toMatch(/something went wrong/i)
  })
})
