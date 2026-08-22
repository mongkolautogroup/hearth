export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

/**
 * Opens Hearth's own authentication screen. Netlify Identity owns the
 * registration, session, and confirmation flow; no request is sent to Manus.
 */
export const startLogin = () => {
  window.location.assign("/auth");
};
