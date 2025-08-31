import { specCache } from "../swagger/cache.js";
import { logger } from "../utils/logger.js";

export async function getCacheInformation() {
  try {
    const stats = specCache.getStats();
    const cacheEntries = stats.urls
      .map((url) => {
        const cached = specCache.get(url);
        if (!cached) return null;

        const now = Date.now();
        const loadedAt = cached.loadedAt.getTime();
        const expiresAt = loadedAt + cached.ttl;
        const isExpired = now > expiresAt;
        const timeToExpiry = expiresAt - now;
        const age = now - loadedAt;

        return {
          url,
          loadedAt: cached.loadedAt.toISOString(),
          ttl: cached.ttl,
          expiresAt: new Date(expiresAt).toISOString(),
          isExpired,
          timeToExpiry: timeToExpiry > 0 ? timeToExpiry : 0,
          age,
          specTitle: cached.spec.info?.title || "Unknown",
          specVersion: cached.spec.info?.version || "Unknown",
          endpointCount: cached.endpoints.length,
        };
      })
      .filter(Boolean);

    const cacheInfo = {
      totalEntries: stats.size,
      activeEntries: cacheEntries.filter(
        (entry): entry is NonNullable<typeof entry> =>
          entry !== null && !entry.isExpired
      ).length,
      expiredEntries: cacheEntries.filter(
        (entry): entry is NonNullable<typeof entry> =>
          entry !== null && entry.isExpired
      ).length,
      cacheEntries: cacheEntries.filter(
        (entry): entry is NonNullable<typeof entry> => entry !== null
      ),
    };

    const formattedText = formatCacheInformation(cacheInfo);

    return {
      content: [
        {
          type: "text",
          text: formattedText,
        },
      ],
    };
  } catch (error) {
    logger.error({ error }, "Failed to get cache information");
    return {
      content: [
        {
          type: "text",
          text: `Error: Failed to get cache information - ${error}`,
        },
      ],
      isError: true,
    };
  }
}

function formatCacheInformation(cacheInfo: any): string {
  let text = "# Cache Information\n\n";

  text += `**Total Cache Entries:** ${cacheInfo.totalEntries}\n`;
  text += `**Active Entries:** ${cacheInfo.activeEntries}\n`;
  text += `**Expired Entries:** ${cacheInfo.expiredEntries}\n\n`;

  if (cacheInfo.cacheEntries.length === 0) {
    text += "No cached specifications found.\n";
    return text;
  }

  text += "## Cached Specifications\n\n";

  cacheInfo.cacheEntries.forEach((entry: any, index: number) => {
    text += `### ${index + 1}. ${entry.specTitle} (${entry.specVersion})\n\n`;
    text += `**URL:** ${entry.url}\n`;
    text += `**Status:** ${entry.isExpired ? "❌ Expired" : "✅ Active"}\n`;
    text += `**Loaded At:** ${entry.loadedAt}\n`;
    text += `**Age:** ${formatDuration(entry.age)}\n`;
    text += `**TTL:** ${formatDuration(entry.ttl)}\n`;

    if (!entry.isExpired) {
      text += `**Expires In:** ${formatDuration(entry.timeToExpiry)}\n`;
      text += `**Expires At:** ${entry.expiresAt}\n`;
    }

    text += `**Endpoints:** ${entry.endpointCount}\n\n`;
  });

  return text;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;

  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;

  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}
