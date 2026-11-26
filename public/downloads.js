async function loadDownloads(channel, platforms) {
  try {
    const response = await fetch(`./releases/${channel}.json`, { cache: "no-store" });
    if (!response.ok) return;
    const releases = await response.json();
    const downloads = platforms.map((platform) => {
      const url = new URL(releases[platform]);
      if (
        url.protocol !== "https:" ||
        !/^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(url.hostname) ||
        url.username ||
        url.password ||
        url.port ||
        !url.pathname.startsWith(`/calendar/${channel}/`)
      ) {
        throw new Error("Invalid download URL");
      }
      return { platform, url };
    });

    for (const { platform, url } of downloads) {
      const button = document.querySelector(`[data-platform="${platform}"]`);
      if (!button) continue;
      const link = document.createElement("a");
      link.className = button.className;
      link.dataset.platform = platform;
      link.href = url.href;
      const label = platform === "android" ? "Android" : button.textContent.trim();
      link.textContent = platform === "android" ? "Download APK" : label;
      link.setAttribute("aria-label", `Download Calendar for ${label}`);
      button.replaceWith(link);
    }
  } catch {
    // Keep the unavailable controls until a complete release is published.
  }
}

loadDownloads("android", ["android"]);
loadDownloads("desktop", ["macos", "windows", "linux"]);
