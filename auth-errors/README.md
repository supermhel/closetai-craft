# auth-errors

Firebase Auth error → human message mapper. One function, zero dependencies.

```ts
import { mapAuthError } from "./authErrors"

try {
  await signInWithEmailAndPassword(auth, email, password)
} catch (error) {
  toast.error(mapAuthError(error)) // "Incorrect email or password."
}
```

What it handles that naive mappings miss:

- **Credential collapsing** — modern Firebase returns `auth/invalid-credential` for both wrong-password and user-not-found (anti account-enumeration). Legacy codes still mapped where they arrive.
- **Password policy** — `auth/password-does-not-meet-requirements` carries the failed rules inside the message (`... [Password must contain an upper case character]`); the mapper extracts and surfaces them verbatim.
- **Popup flows** — closed/cancelled/blocked popups, unauthorized domains, disabled providers.
- **Never leaks internals** — unknown codes and non-Firebase errors fall back to a generic message; the raw `Firebase: Error (...)` string never reaches the user. Log the raw error separately for yourself.

Run tests: `npx vitest run auth-errors`
