export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Send API requests to the existing API Worker.
    if (url.pathname.startsWith("/api/")) {
      return env.API.fetch(request);
    }

    // Serve the React application for all other requests.
    return env.ASSETS.fetch(request);
  },
};