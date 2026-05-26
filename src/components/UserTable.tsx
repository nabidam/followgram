import { useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { UserRecord } from '@/lib/instagram';

interface UserTableProps {
  data: UserRecord[];
}

type SortField = 'username' | 'timestamp';
type SortDir = 'asc' | 'desc';

const ROW_HEIGHT = 60;
const LIST_HEIGHT = 520;

const AVATAR_COLORS = [
  'bg-violet-500',
  'bg-blue-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-indigo-500',
  'bg-teal-500',
  'bg-orange-500',
];

function avatarColor(username: string) {
  return AVATAR_COLORS[username.charCodeAt(0) % AVATAR_COLORS.length];
}

function formatDate(timestamp: number) {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function UserTable({ data }: UserTableProps) {
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('username');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const parentRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    const list = q
      ? data.filter((u) => u.username.toLowerCase().includes(q))
      : data;

    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'username') return mul * a.username.localeCompare(b.username);
      return mul * (a.timestamp - b.timestamp);
    });
  }, [data, query, sortField, sortDir]);

  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  });

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  }

  function SortBtn({ field, label }: { field: SortField; label: string }) {
    const active = sortField === field;
    return (
      <button
        onClick={() => toggleSort(field)}
        className={cn(
          'flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
          active
            ? 'bg-secondary text-foreground'
            : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground',
        )}
      >
        {label}
        {active ? (
          sortDir === 'asc' ? (
            <ArrowUp className="size-3" />
          ) : (
            <ArrowDown className="size-3" />
          )
        ) : (
          <ArrowUpDown className="size-3 opacity-40" />
        )}
      </button>
    );
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <Input
          placeholder="Search username…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-8 max-w-xs text-sm"
        />
        <div className="ml-auto flex items-center gap-1">
          <span className="mr-1 text-xs text-muted-foreground">Sort:</span>
          <SortBtn field="username" label="Name" />
          <SortBtn field="timestamp" label="Date" />
        </div>
      </div>

      {/* Count */}
      <p className="text-xs text-muted-foreground">
        {filtered.length.toLocaleString()} user{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* List */}
      {filtered.length === 0 ? (
        <div
          className="flex items-center justify-center rounded-xl border border-dashed"
          style={{ height: LIST_HEIGHT }}
        >
          <p className="text-sm text-muted-foreground">No users found.</p>
        </div>
      ) : (
        <div
          ref={parentRef}
          className="overflow-y-auto rounded-xl border border-border"
          style={{ height: LIST_HEIGHT }}
        >
          <div
            style={{
              height: virtualizer.getTotalSize(),
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const user = filtered[virtualItem.index];
              const initial = user.username[0]?.toUpperCase() ?? '?';
              return (
                <a
                  key={virtualItem.key}
                  href={`https://instagram.com/${user.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-x-0 flex cursor-pointer items-center gap-3 border-b border-border px-4 transition-colors hover:bg-muted/50 last:border-0"
                  style={{
                    top: virtualItem.start,
                    height: ROW_HEIGHT,
                  }}
                >
                  {/* Avatar */}
                  <div
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white',
                      avatarColor(user.username),
                    )}
                  >
                    {initial}
                  </div>

                  {/* Username */}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                    @{user.username}
                  </span>

                  {/* Date */}
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatDate(user.timestamp)}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
