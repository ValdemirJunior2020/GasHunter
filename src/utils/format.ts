import { formatDistanceToNowStrict } from "date-fns";

export function formatPrice(price?: number | null) {
  if (price == null || Number.isNaN(price)) return "—";
  return `$${price.toFixed(2)}`;
}

export function formatDistanceMiles(miles: number) {
  return `${miles.toFixed(1)} mi`;
}

export function formatRelativeTime(iso?: string) {
  if (!iso) return "No recent report";

  try {
    return `${formatDistanceToNowStrict(new Date(iso), { addSuffix: true })}`;
  } catch {
    return "Unknown";
  }
}
