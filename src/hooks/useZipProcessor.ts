import { useState } from 'react';
import JSZip from 'jszip';
import { parseFollowers, parseFollowing } from '../lib/instagram';
import type { AnalyticsResult } from '../lib/instagram';
import { computeAnalytics } from '../lib/analytics';

type Status = 'idle' | 'processing' | 'success' | 'error';

interface ZipProcessorResult {
  processFile: (file: File) => void;
  status: Status;
  result: AnalyticsResult | null;
  error: string | null;
  reset: () => void;
}

const FOLLOWERS_DIR = 'connections/followers_and_following/';
const FOLLOWING_FILE = `${FOLLOWERS_DIR}following.json`;

export function useZipProcessor(): ZipProcessorResult {
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<AnalyticsResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setStatus('idle');
    setResult(null);
    setError(null);
  }

  function processFile(file: File) {
    if (!file.name.toLowerCase().endsWith('.zip')) {
      setError('Please upload a .zip file.');
      setStatus('error');
      return;
    }

    setStatus('processing');
    setError(null);
    setResult(null);

    void (async () => {
      try {
        const zip = await JSZip.loadAsync(file);

        // Load following.json
        const followingFile = zip.file(FOLLOWING_FILE);
        if (!followingFile) {
          throw new Error(
            `Could not find "${FOLLOWING_FILE}" in the zip. Make sure you uploaded an Instagram data export.`,
          );
        }
        const followingRaw: unknown = JSON.parse(
          await followingFile.async('string'),
        );
        const following = parseFollowing(followingRaw);

        // Find all followers_N.json files
        const followerFiles = Object.keys(zip.files)
          .filter((name) =>
            /^connections\/followers_and_following\/followers_\d+\.json$/.test(
              name,
            ),
          )
          .sort();

        if (followerFiles.length === 0) {
          throw new Error(
            `Could not find any followers_*.json files in "${FOLLOWERS_DIR}". Make sure you uploaded an Instagram data export.`,
          );
        }

        // Parse and merge all followers files, deduplicating by username (keep earliest timestamp)
        const followerMap = new Map<string, number>();
        for (const fname of followerFiles) {
          const ffile = zip.file(fname);
          if (!ffile) continue;
          const raw: unknown = JSON.parse(await ffile.async('string'));
          const parsed = parseFollowers(raw);
          for (const u of parsed) {
            const existing = followerMap.get(u.username);
            if (existing === undefined || u.timestamp < existing) {
              followerMap.set(u.username, u.timestamp);
            }
          }
        }

        const followers = Array.from(followerMap.entries()).map(
          ([username, timestamp]) => ({ username, timestamp }),
        );

        const analytics = computeAnalytics(followers, following);
        setResult(analytics);
        setStatus('success');
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'An unexpected error occurred.';
        setError(message);
        setStatus('error');
      }
    })();
  }

  return { processFile, status, result, error, reset };
}
