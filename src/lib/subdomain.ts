export const SUFFIX = ".lovable.app";

export type Status = "available" | "live" | "claimed" | "blocked" | "unknown";

/** Turns pasted text such as "https://My Shop.lovable.app/x" into "my-shop". */
export function normalizeName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/\.lovable\.app$/, "")
    .replace(/\s+/g, "-");
}

/** Returns why a name cannot be used, or null when it is worth checking. */
export function nameProblem(name: string): string | null {
  if (!name) return "Type a name to check.";
  if (!/^[a-z0-9-]+$/.test(name)) return "Use only letters, numbers and hyphens.";
  if (name.startsWith("-") || name.endsWith("-")) return "A name can't start or end with a hyphen.";
  if (name.length > 63) return "Names can be 63 characters at most.";
  if (/^(id-)?preview--/.test(name)) return "Lovable uses this prefix for previews.";
  return null;
}

export type ProbeResponse = {
  status: number;
  serveError: string | null;
  location: string | null;
  deploymentId: string | null;
};

/**
 * Reads how lovable.app answered for a name. A name is only "available" when
 * Lovable says there is no project there; anything unrecognised stays "unknown".
 */
export function classify({ status, serveError, location, deploymentId }: ProbeResponse): Status {
  if (serveError === "project_not_found") return "available";
  if (serveError === "not_published" || serveError === "cloudflare_no_published_file") {
    return "claimed";
  }
  if (serveError) return "unknown";
  if (location && /(^|\/)blocked\/?$/.test(location)) return "blocked";
  if (deploymentId) return "live";
  if ((status >= 200 && status < 400) || status === 401 || status === 403) return "live";
  return "unknown";
}

export function suggestNames(name: string): string[] {
  const additions = [
    ["", "-app"],
    ["get-", ""],
    ["try-", ""],
    ["", "-hq"],
    ["my-", ""],
    ["use-", ""],
    ["", "-studio"],
    ["", "-ai"],
  ] as const;
  return (
    additions
      // No "my-my-shop" or "shop-app-app".
      .filter(([before]) => !(before && name.startsWith(before)))
      .filter(([, after]) => !(after && name.endsWith(after)))
      .map(([before, after]) => `${before}${name}${after}`)
      .filter((candidate) => nameProblem(candidate) === null)
  );
}
