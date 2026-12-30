import axios from "axios";
import { auth } from "./firebase";
export const endpoint = (
  process.env.NEXT_PUBLIC_BACKEND_API || "http://localhost:5000"
).replace(/\/$/, "");
const api = axios.create();
api.interceptors.request.use(async (config) => {
  const url = new URL(config.url, endpoint);
  if (url.origin !== new URL(endpoint).origin)
    throw Error("Unexpected API origin");
  await auth.authStateReady();
  if (auth.currentUser)
    config.headers.Authorization =
      "Bearer " + (await auth.currentUser.getIdToken());
  else if (config.method !== "get") {
    window.location.assign("/LoginPage");
    throw Error("Sign in required");
  }
  return config;
});
export function socketAuth(done) {
  auth
    .authStateReady()
    .then(() => auth.currentUser?.getIdToken())
    .then((token) => done({ token }))
    .catch(() => done({}));
}
export async function askChef(prompt) {
  const { data } = await api.post(endpoint + "/api/assistant", { prompt });
  return data;
}
export default api;
