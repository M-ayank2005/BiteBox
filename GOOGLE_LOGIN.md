# Google sign-in on Vercel

1. In Firebase Authentication, enable Google and add bite-box-chi.vercel.app to Authorized domains.
2. In the same project's Google Cloud console, select the web OAuth client used by Firebase Authentication. Keep existing URIs and add https://bite-box-chi.vercel.app/__/auth/handler to Authorized redirect URIs. The callback has no trailing slash.
3. Deploy the Next.js change with the original settings first. Verify /__/auth/handler serves the Firebase helper, without a redirect to a slash-suffixed URL. Check NEXT_PUBLIC_FIREBASE_PROJECT_ID is the actual project ID.
4. On the Vercel frontend, set NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN to bite-box-chi.vercel.app in Production only and rebuild. Use a hostname without scheme or slash. Keep the original Firebase auth domain in development and previews. Restore the original firebaseapp.com hostname and redeploy to roll back.
5. Try desktop popup, blocked popup, touch device and cancellation. Verify /LoginPage/?next=/postrecipe returns to the editor after successful login. A cancelled popup should stay on the form. Test with a real account before announcing availability.

Run node --test tests/googleLogin.test.mjs. The reverse proxy uses the Firebase project ID as the upstream so changing the public auth domain cannot create a proxy loop. See [Firebase redirect guidance](https://firebase.google.com/docs/auth/web/redirect-best-practices).
