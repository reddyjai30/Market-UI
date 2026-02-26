export const getDisplayUrl = (url, platform) => {
  try {
    const { hostname, pathname } = new URL(url);

    // Social platforms - show path only
    if (platform !== "blog" && platform !== "rss" && platform !== "website") {
      return pathname.replace(/^\/+/, "") || "/";
    }

    return `${hostname}${pathname}`;
  } catch {
    return url.replace(/^https?:\/\//, "");
  }
};

