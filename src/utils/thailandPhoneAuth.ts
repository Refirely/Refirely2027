import {
  PhoneAuthProvider,
  RecaptchaVerifier,
  linkWithCredential,
  updatePhoneNumber,
} from 'firebase/auth';
import { auth } from '../firebase';

export interface NormalizedThailandPhone {
  /** Raw digits extracted from user input */
  rawDigits: string;
  /** Up to 9 local Thai mobile digits without leading 0 or 66 (e.g. "812345678") */
  local9: string;
  /** True only for valid 9-digit Thailand mobile numbers starting with 6, 8, or 9 */
  isValid: boolean;
  /** Strict E.164 format (e.g. "+66812345678") when valid, otherwise null */
  e164: string | null;
  /** Human-friendly display format (e.g. "+66 81 234 5678") */
  displayFormatted: string;
}

/**
 * Normalizes a Thailand mobile phone number entered in local format
 * (e.g. "081-234-5678", "81 234 5678", or "+66 81 234 5678") into strict E.164 "+66XXXXXXXXX".
 * Thai mobile prefixes are 06x, 08x, and 09x (9 digits after +66).
 */
export function normalizeThailandLocalPhone(input: string): NormalizedThailandPhone {
  const rawDigits = input.replace(/\D/g, '');
  let local = rawDigits;

  // Allow pasting full +66 / 66 number gracefully
  if (local.startsWith('66') && local.length >= 10) {
    local = local.slice(2);
  }
  // Strip single leading national trunk '0' (e.g., 0812345678 -> 812345678)
  if (local.startsWith('0')) {
    local = local.slice(1);
  }

  const local9 = local.slice(0, 9);
  const isValid = /^[689]\d{8}$/.test(local9);
  const e164 = isValid ? `+66${local9}` : null;

  let displayFormatted = '+66';
  if (local9.length > 0) {
    const p1 = local9.slice(0, 2);
    const p2 = local9.slice(2, 5);
    const p3 = local9.slice(5, 9);
    displayFormatted = `+66 ${[p1, p2, p3].filter(Boolean).join(' ')}`;
  }

  return {
    rawDigits,
    local9,
    isValid,
    e164,
    displayFormatted,
  };
}

/**
 * Formats an E.164 Thailand number "+66812345678" into "+66 81 234 5678".
 */
export function formatThailandE164(e164?: string | null): string {
  if (!e164) return '';
  const match = e164.match(/^\+66(\d{2})(\d{3})(\d{4})$/);
  if (!match) return e164;
  return `+66 ${match[1]} ${match[2]} ${match[3]}`;
}

/**
 * Checks whether an E.164 string is a valid Thailand (+66) mobile number.
 */
export function isValidThailandE164(e164?: string | null): boolean {
  if (!e164) return false;
  return /^\+66[689]\d{8}$/.test(e164.trim());
}

/**
 * Safely clears an existing invisible RecaptchaVerifier and creates a fresh instance
 * bound to the given container ID.
 */
export async function createThailandRecaptchaVerifier(
  containerId: string,
  existingVerifier?: RecaptchaVerifier | null,
  onExpired?: () => void
): Promise<RecaptchaVerifier> {
  if (existingVerifier) {
    try {
      existingVerifier.clear();
    } catch {
      // Ignore cleanup errors from an already-cleared widget
    }
  }

  const containerEl = document.getElementById(containerId);
  if (!containerEl) {
    throw new Error('SMS verification container is not ready. Please refresh the page and try again.');
  }
  // Prevent "reCAPTCHA has already been rendered in this element" on retries
  containerEl.innerHTML = '';

  const verifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    'expired-callback': () => {
      onExpired?.();
    },
  });

  await verifier.render();
  return verifier;
}

/**
 * Sends a Firebase Phone Auth SMS OTP to a verified Thailand (+66) number
 * WITHOUT signing out or replacing the user's existing Google/Refirely session.
 */
export async function sendThailandSmsOtp(
  e164Phone: string,
  recaptchaVerifier: RecaptchaVerifier
): Promise<string> {
  if (!auth.currentUser) {
    throw new Error('Please sign in to Refirely before verifying your Thailand mobile number.');
  }
  if (!isValidThailandE164(e164Phone)) {
    throw new Error('Only Thailand (+66) mobile numbers starting with 06, 08, or 09 are accepted.');
  }

  const phoneProvider = new PhoneAuthProvider(auth);
  const verificationId = await phoneProvider.verifyPhoneNumber(e164Phone, recaptchaVerifier);
  return verificationId;
}

/**
 * Verifies the 6-digit SMS OTP code and links/updates the verified Thailand (+66)
 * mobile number on the signed-in Firebase Auth user while preserving their Google account.
 */
export async function confirmThailandSmsOtp(
  verificationId: string,
  otpCode: string,
  expectedE164: string
): Promise<{ verifiedPhone: string; verifiedAt: string }> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Your Refirely sign-in session expired. Please sign in again.');
  }

  const cleanOtp = otpCode.replace(/\D/g, '');
  if (cleanOtp.length !== 6) {
    throw new Error('Please enter the 6-digit SMS verification code.');
  }

  const credential = PhoneAuthProvider.credential(verificationId, cleanOtp);
  const hasPhoneLinked =
    Boolean(currentUser.phoneNumber) ||
    currentUser.providerData.some((provider) => provider.providerId === 'phone');

  if (hasPhoneLinked) {
    await updatePhoneNumber(currentUser, credential);
  } else {
    try {
      await linkWithCredential(currentUser, credential);
    } catch (linkErr: unknown) {
      const code = (linkErr as { code?: string })?.code;
      if (code === 'auth/provider-already-linked') {
        await updatePhoneNumber(currentUser, credential);
      } else {
        throw linkErr;
      }
    }
  }

  try {
    await currentUser.reload();
  } catch {
    // Non-fatal; expectedE164 was just verified by Firebase servers
  }

  const verifiedPhone = auth.currentUser?.phoneNumber || expectedE164;
  return {
    verifiedPhone,
    verifiedAt: new Date().toISOString(),
  };
}

/**
 * Maps Firebase Phone Auth error codes into clear, user-friendly guidance.
 */
export function mapPhoneAuthErrorToFriendlyMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const rawMessage = err instanceof Error ? err.message : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Firebase SMS OTP is not enabled yet for this project. Please enable the Phone sign-in provider in Firebase Console → Authentication → Sign-in method.';
    case 'auth/billing-not-enabled':
      return 'Sending real SMS OTPs to Thailand (+66) requires upgrading the Firebase project to the Blaze plan (or adding a test +66 number in Firebase Console).';
    case 'auth/unauthorized-domain':
      return 'This website domain is not yet authorized for Firebase Phone Auth. Add this domain under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/invalid-phone-number':
      return 'Please enter a valid Thailand (+66) mobile number starting with 06, 08, or 09 (9 digits after +66).';
    case 'auth/missing-phone-number':
      return 'Please enter your Thailand (+66) mobile number first.';
    case 'auth/invalid-verification-code':
      return 'Incorrect 6-digit OTP code. Please check your Thailand SMS inbox and try again.';
    case 'auth/code-expired':
      return 'This OTP code has expired. Please click "Resend OTP" to request a new SMS code.';
    case 'auth/too-many-requests':
      return 'Too many SMS OTP requests from this device or number. Please wait a few minutes before trying again.';
    case 'auth/quota-exceeded':
      return 'The daily SMS OTP quota has been reached. Please try again later.';
    case 'auth/credential-already-in-use':
    case 'auth/account-exists-with-different-credential':
      return 'This Thailand (+66) mobile number is already linked to another Refirely account. Please verify your own Thailand number or sign in with that account.';
    case 'auth/requires-recent-login':
      return 'For account security, please sign out and sign back in with Google before changing your verified Thailand mobile number.';
    case 'auth/captcha-check-failed':
    case 'auth/invalid-app-credential':
      return 'Security verification (reCAPTCHA) did not complete. Please disable strict ad/script blockers for this page and try again.';
    case 'auth/network-request-failed':
      return 'Network error while reaching Firebase SMS servers. Please check your connection and try again.';
    default:
      if (rawMessage && !rawMessage.includes('Firebase:')) {
        return rawMessage;
      }
      return rawMessage || 'Could not complete Thailand SMS verification. Please try again.';
  }
}
