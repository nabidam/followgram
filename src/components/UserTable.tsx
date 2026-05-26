import { useMemo, useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import type { UserRecord } from '@/lib/instagram';

interface UserTableProps {
  data: UserRecord[];
}

type SortField = 'username' | 'timestamp';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 200;

function SortIcon({
  field,
  sortField,
  sortDir,
}: {
  field: SortField;
  sortField: SortField;
  sortDir: SortDir;
}) {
  if (sortField !== field)
    return <ArrowUpDown className="ml-1 inline size-3 opacity-40" />;
  return sortDir === 'asc' ? (
    <ArrowUp className="ml-1 inline size-3" />
  ) : (
    <ArrowDown className="ml-1 inline size-3" />
  );
}

export function UserTable({ data }: UserTableProps) {
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('username');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    const list = q
      ? data.filter((u) => u.username.toLowerCase().includes(q))
      : data;

    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'username') {
        return mul * a.username.localeCompare(b.username);
      }
      return mul * (a.timestamp - b.timestamp);
    });
  }, [data, query, sortField, sortDir]);

  const visible = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = visible.length < filtered.length;

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setPage(1);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Input
          placeholder="Search username…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          className="max-w-xs"
        />
        <span className="text-sm text-muted-foreground">
          {filtered.length.toLocaleString()} user
          {filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No users found.
        </p>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <button
                    onClick={() => toggleSort('username')}
                    className="flex items-center font-medium hover:text-foreground"
                  >
                    Username
                    <SortIcon field="username" sortField={sortField} sortDir={sortDir} />
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    onClick={() => toggleSort('timestamp')}
                    className="flex items-center font-medium hover:text-foreground"
                  >
                    Followed on
                    <SortIcon field="timestamp" sortField={sortField} sortDir={sortDir} />
                  </button>
                </TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((user) => (
                <TableRow key={user.username}>
                  <TableCell className="font-medium">
                    @{user.username}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(user.timestamp * 1000).toLocaleDateString(
                      'en-US',
                      { year: 'numeric', month: 'short', day: 'numeric' },
                    )}
                  </TableCell>
                  <TableCell>
                    <a
                      href={`https://instagram.com/${user.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <ExternalLink className="size-3" />
                      View
                    </a>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
              >
                Load more ({(filtered.length - visible.length).toLocaleString()}{' '}
                remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
