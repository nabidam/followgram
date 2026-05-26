import type { UserRecord, AnalyticsResult, Insights, MonthlyDataPoint } from './instagram';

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
  const insights = computeInsights(followers, following, mutuals, notFollowingBack, temporalData);

  return {
    totalFollowers: followers.length,
    totalFollowing: following.length,
    mutuals,
    notFollowingBack,
    notFollowedBack,
    temporalData,
    insights,
  };
}

function computeInsights(
  followers: UserRecord[],
  following: UserRecord[],
  mutuals: UserRecord[],
  notFollowingBack: UserRecord[],
  temporalData: MonthlyDataPoint[],
): Insights {
  const nowSecs = Date.now() / 1000;
  const oneYear = 365.25 * 24 * 3600;
  const thirtyDays = 30 * 24 * 3600;

  const followBackRate = following.length > 0
    ? (mutuals.length / following.length) * 100
    : 0;

  const allUnique = followers.length + following.length - mutuals.length;
  const symmetryScore = allUnique > 0
    ? (mutuals.length / allUnique) * 100
    : 0;

  const networkRatio = following.length > 0
    ? followers.length / following.length
    : 0;

  const ghostFollowing = notFollowingBack.filter(u => (nowSecs - u.timestamp) >= oneYear);

  const recentFollowers = followers.filter(u => (nowSecs - u.timestamp) <= thirtyDays).length;

  const oldestFollower = followers.length > 0
    ? followers.reduce((min, u) => u.timestamp < min.timestamp ? u : min)
    : null;

  // Best growth month: month with highest new follower count
  let bestGrowthMonth: Insights['bestGrowthMonth'] = null;
  if (temporalData.length > 1) {
    let maxCount = 0;
    let maxLabel = '';
    for (let i = 0; i < temporalData.length; i++) {
      const count = i === 0
        ? temporalData[0].followers
        : temporalData[i].followers - temporalData[i - 1].followers;
      if (count > maxCount) { maxCount = count; maxLabel = temporalData[i].label; }
    }
    if (maxCount > 0) bestGrowthMonth = { label: maxLabel, count: maxCount };
  }

  return {
    followBackRate,
    symmetryScore,
    networkRatio,
    ghostFollowing,
    recentFollowers,
    oldestFollower,
    bestGrowthMonth,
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
