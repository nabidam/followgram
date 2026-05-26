import type { UserRecord, AnalyticsResult, MonthlyDataPoint } from './instagram';

export function computeAnalytics(
  followers: UserRecord[],
  following: UserRecord[],
): AnalyticsResult {
  const followerSet = new Set(followers.map((u) => u.username));
  const followingSet = new Set(following.map((u) => u.username));

  const mutuals = followers.filter((u) => followingSet.has(u.username));
  const notFollowingBack = following.filter((u) => !followerSet.has(u.username));
  const notFollowedBack = followers.filter((u) => !followingSet.has(u.username));

  const temporalData = buildTemporalData(followers, following);

  return {
    totalFollowers: followers.length,
    totalFollowing: following.length,
    mutuals,
    notFollowingBack,
    notFollowedBack,
    temporalData,
  };
}

function toMonthKey(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatLabel(sortKey: string): string {
  const [year, month] = sortKey.split('-');
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function buildTemporalData(
  followers: UserRecord[],
  following: UserRecord[],
): MonthlyDataPoint[] {
  // Count new entries per month
  const followerCounts = new Map<string, number>();
  const followingCounts = new Map<string, number>();

  for (const u of followers) {
    const key = toMonthKey(u.timestamp);
    followerCounts.set(key, (followerCounts.get(key) ?? 0) + 1);
  }
  for (const u of following) {
    const key = toMonthKey(u.timestamp);
    followingCounts.set(key, (followingCounts.get(key) ?? 0) + 1);
  }

  const allKeys = new Set([...followerCounts.keys(), ...followingCounts.keys()]);
  const sortedKeys = [...allKeys].sort();

  const points: MonthlyDataPoint[] = [];
  let cumulativeFollowers = 0;
  let cumulativeFollowing = 0;

  for (const sortKey of sortedKeys) {
    cumulativeFollowers += followerCounts.get(sortKey) ?? 0;
    cumulativeFollowing += followingCounts.get(sortKey) ?? 0;
    points.push({
      label: formatLabel(sortKey),
      sortKey,
      followers: cumulativeFollowers,
      following: cumulativeFollowing,
    });
  }

  return points;
}
