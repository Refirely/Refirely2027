// Test-only adapter for the official Auth emulator's mock Google provider.
import { auth, googleProvider } from '../../src/firebase';
import { signInWithCredential, GoogleAuthProvider } from 'firebase/auth';
if (auth.app.options.projectId !== 'demo-refirely' || auth.emulatorConfig?.host !== '127.0.0.1') {
  throw Error('Requires the loopback Auth emulator');
}
export async function google(email: string) {
  const fixture = {sub: email, email, email_verified:true, name:'Fictional Owner'};
  const result = await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify(fixture)));
  return result.user.emailVerified && result.providerId === googleProvider.providerId;
}
export function uid() { return auth.currentUser?.uid; }
export async function logout() { await auth.signOut(); }
