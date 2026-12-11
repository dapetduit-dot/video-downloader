export async function onRequestGet({ env }) {
  const configured = Boolean(env.RAPIDAPI_HOST && env.RAPIDAPI_KEY);
  return Response.json(
    {
      configured,
      host: configured ? env.RAPIDAPI_HOST : null
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff"
      }
    }
  );
}
