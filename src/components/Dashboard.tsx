import { useState } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { AnalyticsResult } from '@/lib/instagram';
import { StatCards } from './StatCards';
import { UserTable } from './UserTable';
import { GrowthChart } from './GrowthChart';
import { ThemeToggle } from './ThemeToggle';

interface DashboardProps {
  result: AnalyticsResult;
  onReset: () => void;
}

type TabValue = 'not-following-back' | 'not-followed-back' | 'mutuals';

interface Tab {
  value: TabValue;
  label: string;
  count: number;
  description: string;
  data: AnalyticsResult['mutuals'];
}

export function Dashboard({ result, onReset }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabValue>('not-following-back');

  const tabs: Tab[] = [
    {
      value: 'not-following-back',
      label: 'Not Following Back',
      count: result.notFollowingBack.length,
      description: "You follow these accounts, but they don't follow you back.",
      data: result.notFollowingBack,
    },
    {
      value: 'not-followed-back',
      label: "Don't Follow Back",
      count: result.notFollowedBack.length,
      description: "These accounts follow you, but you don't follow them back.",
      data: result.notFollowedBack,
    },
    {
      value: 'mutuals',
      label: 'Mutual Follows',
      count: result.mutuals.length,
      description: 'You and these accounts follow each other.',
      data: result.mutuals,
    },
  ];

  const active = tabs.find((t) => t.value === activeTab)!;

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Followgram
            </h1>
            <p className="text-sm text-muted-foreground">
              Instagram connection analysis
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={onReset}>
              <Upload className="size-4" />
              Upload another file
            </Button>
          </div>
        </div>

        <StatCards
          totalFollowers={result.totalFollowers}
          totalFollowing={result.totalFollowing}
          mutuals={result.mutuals.length}
          notFollowingBack={result.notFollowingBack.length}
        />

        <GrowthChart data={result.temporalData} />

        {/* Users section */}
        <div className="rounded-xl border border-border bg-card">
          {/* Tab bar */}
          <div className="flex border-b border-border">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  'flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
                  activeTab === tab.value
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums',
                    activeTab === tab.value
                      ? 'bg-foreground/10 text-foreground'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {tab.count.toLocaleString()}
                </span>
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-4">
            <p className="mb-4 text-sm text-muted-foreground">
              {active.description}
            </p>
            <UserTable data={active.data} />
          </div>
        </div>
      </div>
    </div>
  );
}
