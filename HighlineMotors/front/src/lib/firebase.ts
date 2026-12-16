// Firebase sign-in for the front end.
// The browser signs in with Firebase (email + password), Firebase hands back an ID token,
// and every request to the ASP.NET backend carries it as "Authorization: Bearer <token>".
// The backend checks the token in Program.cs (AddJwtBearer) and looks up the employee by firebase_uid.
import { initializeApp } from 'firebase/app'
import {
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'

const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'highlinemotors'

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? `${projectId}.firebaseapp.com`,
  projectId,
})

export const auth = getAuth(app)

// Firebase restores a saved login on page load; this resolves once it has decided.
const ready = new Promise<void>((resolve) => {
  const stop = onAuthStateChanged(auth, () => {
    stop()
    resolve()
  })
})

export async function currentUser(): Promise<User | null> {
  await ready
  return auth.currentUser
}

/** The ID token for the signed-in user (Firebase refreshes it when it expires), or null. */
export async function idToken(): Promise<string | null> {
  const user = await currentUser()
  return user ? user.getIdToken() : null
}

export async function signIn(email: string, password: string, remember: boolean) {
  if (!import.meta.env.VITE_FIREBASE_API_KEY) {
    throw new Error('Firebase is not set up: add VITE_FIREBASE_API_KEY to front/.env.local and restart npm run dev.')
  }
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
  try {
    await signInWithEmailAndPassword(auth, email, password)
  } catch (e) {
    const code = (e as { code?: string }).code ?? ''
    if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email'].includes(code)) {
      throw new Error('Wrong email or password.')
    }
    if (code === 'auth/too-many-requests') throw new Error('Too many tries. Wait a minute and try again.')
    if (code === 'auth/network-request-failed') throw new Error("Can't reach Firebase. Check your connection.")
    throw new Error(`Sign-in failed (${code || 'unknown error'}).`)
  }
}

export function signOutUser() {
  return signOut(auth)
}
