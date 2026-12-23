import { initializeApp, deleteApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence, connectAuthEmulator,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, type User, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, doc, initializeFirestore, setDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { UserAccount } from '../types';

export function verifiedOwner(user: Pick<User,'email'|'emailVerified'> | null) {
  return !!user?.emailVerified && user.email?.toLowerCase() === 'ganesh.indireddy@gmail.com';
}

// Keep legacy profiles for an owner-verified transition. Never use their passwords.
export function cleanAccounts(raw: string): UserAccount[] {
  const accounts = JSON.parse(raw, (key, value) => key === 'password' ? undefined : value);
  if (!Array.isArray(accounts)) throw new Error('Invalid account cache');
  return accounts;
}

export function loginEmail(identifier: string, accounts: UserAccount[]) {
  const key = identifier.trim().toLowerCase();
  if (key.includes('@')) return key;
  if (!key) return '';
  const matches = accounts.filter(a => a.id.toLowerCase() === key || a.username?.toLowerCase() === key);
  return matches.length === 1 ? matches[0].email.trim().toLowerCase() : '';
}

export async function emailSession(auth: Auth, action: 'signup' | 'login', email: string, password: string) {
  const operation = action === 'signup' ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
  const {user} = await operation(auth, email, password);
  if (auth.currentUser?.uid !== user.uid) throw new Error('Session changed');
  return user;
}

// An administrator registering a member must never become that member.
export async function provisionMember(primary: Auth, email: string, password: string, profile: Pick<UserAccount, 'id' | 'name'>) {
  if (!verifiedOwner(primary.currentUser)) throw new Error('Verified administrator required');
  const app = initializeApp(primary.app.options, 'member-registration');
  try {
    const secondary = initializeAuth(app, {persistence: inMemoryPersistence});
    if (app.options.projectId === 'demo-refirely') connectAuthEmulator(secondary, 'http://127.0.0.1:9099');
    const {uid} = await emailSession(secondary, 'signup', email, password);
    const db = initializeFirestore(app, {}, firebaseConfig.firestoreDatabaseId);
    if (app.options.projectId === 'demo-refirely') connectFirestoreEmulator(db, '127.0.0.1', 8080);
    try {
      await setDoc(doc(db, 'users', uid), {
        id: uid, userId: uid, activeAccountId: profile.id, name: profile.name, email, role: 'member',
      });
      return {uid, initialized:true};
    } catch {
      return {uid, initialized:false};
    }
  } finally {
    await deleteApp(app);
  }
}
