/**
 * Maps Firebase Auth errors to friendly, specific user-facing messages.
 *
 * Login/signup surfaces these instead of the raw Firebase string so users see
 * "Incorrect email or password" rather than "Firebase: Error
 * (auth/wrong-password).".
 *
 * Note on account enumeration: modern Firebase collapses wrong-password and
 * user-not-found into `auth/invalid-credential` to avoid revealing whether an
 * email is registered. We honour the distinct legacy codes where they still
 * arrive, and give a safe combined message for `invalid-credential`.
 */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/user-not-found': 'No account found with that email.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/invalid-login-credentials': 'Incorrect email or password.',
  'auth/invalid-email': 'That email address doesn’t look right.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/email-already-in-use': 'An account already exists with that email.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/missing-password': 'Please enter your password.',
  'auth/too-many-requests': 'Too many attempts. Please try again in a little while.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled.',
  'auth/cancelled-popup-request': 'Sign-in was cancelled.',
  'auth/popup-blocked': 'Your browser blocked the sign-in popup. Please allow popups and try again.',
  'auth/account-exists-with-different-credential':
    'An account already exists with this email using a different sign-in method.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/operation-not-allowed': 'This sign-in method is currently disabled. Please try another way to sign in.',
  'auth/unauthorized-domain': 'Sign-in is not allowed from this address. Please use the official site.',
  'auth/requires-recent-login': 'Please sign in again to continue.',
  'permission-denied': 'You are signed in, but we couldn’t save your profile. Please try again.',
}

const GENERIC_MESSAGE = 'Something went wrong. Please try again.'

/**
 * Firebase appends the failed password-policy rules to the error message,
 * e.g. "... Missing password requirements: [Password must contain an upper
 * case character, Password must be at least 8 characters]". Surface them.
 */
function passwordRequirementsMessage(error: unknown): string {
  const fallback = 'Your password doesn’t meet the requirements. Please choose a stronger password.'
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message: unknown }).message
    if (typeof message === 'string') {
      const match = message.match(/\[([^\]]+)\]/)
      if (match) return `${match[1].trim()}.`.replace(/\.\.$/, '.')
    }
  }
  return fallback
}

function getCode(error: unknown): string | null {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code: unknown }).code
    if (typeof code === 'string') return code
  }
  return null
}

/**
 * Returns a friendly message for any auth error. Falls back to a generic
 * message for unknown codes or non-Firebase errors — never leaks raw internals.
 */
export function mapAuthError(error: unknown): string {
  const code = getCode(error)
  if (code === 'auth/password-does-not-meet-requirements') {
    return passwordRequirementsMessage(error)
  }
  if (code && code in AUTH_ERROR_MESSAGES) {
    return AUTH_ERROR_MESSAGES[code]
  }
  return GENERIC_MESSAGE
}
