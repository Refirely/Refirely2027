import React from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider, useApp } from '../../src/context/AppContext';
import { auth } from '../../src/firebase';
import { signOut } from 'firebase/auth';
function Probe() {
  const context = useApp();
  Object.assign(window, { member: context, firebaseSignOut: () => signOut(auth) });
  return null;
}
createRoot(document.getElementById('root')!).render(<AppProvider><Probe /></AppProvider>);
