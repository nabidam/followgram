export interface UserRecord {
  username: string;
  timestamp: number; // Unix seconds
}

export interface ParsedData {
  followers: UserRecord[];
  following: UserRecord[];
}

export interface MonthlyDataPoint {
  label: string;
  sortKey: string;
  followers: number;
  following: number;
}

export interface AnalyticsResult {
  totalFollowers: number;
  totalFollowing: number;
  mutuals: UserRecord[];
  notFollowingBack: UserRecord[];
  notFollowedBack: UserRecord[];
  temporalData: MonthlyDataPoint[];
}

interface RawStringListItem {
  href?: string;
  value?: string;
  timestamp?: number;
}

interface RawFollowEntry {
  title?: string;
  string_list_data?: RawStringListItem[];
}

interface RawFollowingJson {
  relationships_following: RawFollowEntry[];
}

function isRawFollowEntry(val: unknown): val is RawFollowEntry {
  return typeof val === 'object' && val !== null;
}

export function parseFollowing(raw: unknown): UserRecord[] {
  if (
    typeof raw !== 'object' ||
    raw === null ||
    !Array.isArray((raw as RawFollowingJson).relationships_following)
  ) {
    throw new Error(
      'Invalid following.json: expected { relationships_following: [...] }',
    );
  }

  const entries = (raw as RawFollowingJson).relationships_following;
  const results: UserRecord[] = [];

  for (const item of entries) {
    if (!isRawFollowEntry(item)) continue;
    const username = item.title;
    const timestamp = item.string_list_data?.[0]?.timestamp;
    if (!username || typeof username !== 'string' || username.trim() === '')
      continue;
    if (typeof timestamp !== 'number' || timestamp <= 0) continue;
    results.push({ username: username.trim(), timestamp });
  }

  return results;
}

export function parseFollowers(raw: unknown): UserRecord[] {
  if (!Array.isArray(raw)) {
    throw new Error('Invalid followers JSON: expected a root array');
  }

  const results: UserRecord[] = [];

  for (const item of raw as unknown[]) {
    if (!isRawFollowEntry(item)) continue;
    const sld = (item as RawFollowEntry).string_list_data;
    if (!Array.isArray(sld) || sld.length === 0) {
      console.warn('Skipping follower entry with empty string_list_data');
      continue;
    }
    const username = sld[0].value;
    const timestamp = sld[0].timestamp;
    if (!username || typeof username !== 'string' || username.trim() === '')
      continue;
    if (typeof timestamp !== 'number' || timestamp <= 0) continue;
    results.push({ username: username.trim(), timestamp });
  }

  return results;
}
