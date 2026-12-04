// The comments admin dashboard hands its token to this site by opening
// `/#comments-admin-token=<token>` (an empty value signs out). The fragment
// never reaches a server; it is stored, then dropped from the URL so the token
// doesn't linger in the address bar or history.
const FRAGMENT_PREFIX = "#comments-admin-token=";

export default defineNuxtPlugin(() => {
  if (!location.hash.startsWith(FRAGMENT_PREFIX)) return;
  const token = decodeURIComponent(location.hash.slice(FRAGMENT_PREFIX.length));
  if (token) localStorage.setItem(COMMENTS_ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(COMMENTS_ADMIN_TOKEN_KEY);
  // Through the router, once the app is ready: Nuxt replays the initial URL
  // (fragment included) while booting, undoing an earlier cleanup.
  const router = useRouter();
  onNuxtReady(() => {
    const { path, query } = router.currentRoute.value;
    router.replace({ path, query, hash: "" });
  });
});
