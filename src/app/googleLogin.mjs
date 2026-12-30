export function authMessage(error) {
  const messages = {
    "auth/popup-blocked": "Google’s window was blocked. Try another browser or sign in with email.",
    "auth/popup-closed-by-user": "Google sign-in was closed. You can try again.",
    "auth/cancelled-popup-request": "Sign-in was cancelled. Please try again.",
    "auth/unauthorized-domain": "Google sign-in is unavailable on this domain. Please use email.",
    "auth/network-request-failed": "Check your connection and try again.",
    "auth/invalid-credential": "Check your email and password and try again.",
    "auth/email-already-in-use": "This email already has an account. Try signing in.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Wait a few minutes before trying again.",
    "auth/web-storage-unsupported": "Allow site storage to continue signing in.",
    "auth/account-exists-with-different-credential": "Use the sign-in method you originally chose for this email.",
  }
  return messages[error?.code] || "Sign-in failed. Please try again or use another sign-in method."
}

export async function startGoogle({popup, redirect, sameTab, mobile}) {
  if (redirect && (sameTab || mobile)) return redirect()
  try {
    return await popup()
  } catch (error) {
    if (error.code !== "auth/popup-blocked" || !redirect) throw error
    return redirect()
  }
}
