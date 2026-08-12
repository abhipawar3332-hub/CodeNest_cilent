const rawServer = import.meta.env.VITE_SERVER;

// Never fall back to a plaintext localhost API in a production build: credentials
// are sent with every request (withCredentials), so an unconfigured build must not
// downgrade them to http. Same-origin relative requests are used instead.
const fallbackServer = import.meta.env.PROD ? "" : "http://localhost:5000";

if (!rawServer && import.meta.env.PROD) {
  console.error(
    "VITE_SERVER is not configured; API calls will be made against the current origin."
  );
}

export const server = (rawServer || fallbackServer).replace(/\/$/, "");

export const config = {
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
};
