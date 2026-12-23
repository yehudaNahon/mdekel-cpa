function visitId() {
  const id = crypto.randomUUID();
  try {
    const saved = sessionStorage.getItem("posthog-visit");
    if (saved && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(saved))
      return saved;
    sessionStorage.setItem("posthog-visit", id);
  } catch {
    // Private browsers can block tab storage.
  }
  return id;
}

export function capturePageview(token?: string, host?: string) {
  if (
    !token ||
    !host ||
    location.origin !== "https://mdekel.com" ||
    navigator.doNotTrack === "1"
  )
    return;
  const page = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!page) return;
  const path = new URL(page.href).pathname;
  const id = visitId();
  void fetch(`${host}/i/v0/e/`, {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: token,
      event: "$pageview",
      distinct_id: id,
      properties: {
        $session_id: id,
        $current_url: location.origin + path,
        $host: location.hostname,
        $pathname: path,
        $process_person_profile: false,
        $geoip_disable: true,
      },
    }),
  }).catch(() => {});
}
