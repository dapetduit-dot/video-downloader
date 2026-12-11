const ALLOWED_HOSTS = [
  "tiktok.com", "tiktokv.com", "instagram.com", "youtube.com", "youtu.be",
  "facebook.com", "fb.watch", "x.com", "twitter.com", "pinterest.com",
  "pin.it", "threads.net", "capcut.com", "suno.com", "soundcloud.com",
  "reddit.com", "vimeo.com", "dailymotion.com", "likee.video", "linkedin.com"
];

function isAllowedUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    const host = url.hostname.toLowerCase();
    return ALLOWED_HOSTS.some((domain) => host === domain || host.endsWith("." + domain));
  } catch {
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.RAPIDAPI_HOST || !env.RAPIDAPI_KEY) {
    return Response.json(
      { error: "RapidAPI belum dikonfigurasi. API gratis tetap dapat digunakan." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  if (!body || typeof body.url !== "string" || !isAllowedUrl(body.url)) {
    return Response.json({ error: "URL platform tidak didukung." }, { status: 400 });
  }

  const host = String(env.RAPIDAPI_HOST).trim();
  if (!/^[a-z0-9.-]+$/i.test(host)) {
    return Response.json({ error: "Konfigurasi RapidAPI Host tidak valid." }, { status: 500 });
  }

  try {
    const upstream = await fetch("https://" + host + "/v1/social/autolink", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-RapidAPI-Key": env.RAPIDAPI_KEY,
        "X-RapidAPI-Host": host
      },
      body: JSON.stringify({ url: body.url })
    });
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") || "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch {
    return Response.json({ error: "Layanan RapidAPI tidak dapat dihubungi." }, { status: 502 });
  }
}
