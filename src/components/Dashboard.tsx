import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import type { AnalyticsResult } from '@/lib/instagram';
import { StatCards } from './StatCards';
import { UserTable } from './UserTable';
import { GrowthChart } from './GrowthChart';

interface DashboardProps {
  result: AnalyticsResult;
  onReset: () => void;
}

export function Dashboard({ result, onReset }: DashboardProps) {
  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Followgram
            </h1>
            <p className="text-sm text-muted-foreground">
              Instagram connection analysis
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onReset}>
            <Upload className="size-4" />
            Upload another file
          </Button>
        </div>

        <StatCards
          totalFollowers={result.totalFollowers}
          totalFollowing={result.totalFollowing}
          mutuals={result.mutuals.length}
          notFollowingBack={result.notFollowingBack.length}
        />

        <GrowthChart data={result.temporalData} />

        <Tabs defaultValue="not-following-back">
          <TabsList>
            <TabsTrigger value="not-following-back">
              Not Following Back
              <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-xs font-medium">
                {result.notFollowingBack.length.toLocaleString()}
              </span>
            </TabsTrigger>
            <TabsTrigger value="not-followed-back">
              Don't Follow Back
              <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-xs font-medium">
                {result.notFollowedBack.length.toLocaleString()}
              </span>
            </TabsTrigger>
            <TabsTrigger value="mutuals">
              Mutual Follows
              <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-xs font-medium">
                {result.mutuals.length.toLocaleString()}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="not-following-back" className="mt-4">
            <p className="mb-3 text-sm text-muted-foreground">
              You follow these accounts, but they don&apos;t follow you back.
            </p>
            <UserTable data={result.notFollowingBack} />
          </TabsContent>

          <TabsContent value="not-followed-back" className="mt-4">
            <p className="mb-3 text-sm text-muted-foreground">
              These accounts follow you, but you don&apos;t follow them back.
            </p>
            <UserTable data={result.notFollowedBack} />
          </TabsContent>

          <TabsContent value="mutuals" className="mt-4">
            <p className="mb-3 text-sm text-muted-foreground">
              You and these accounts follow each other.
            </p>
            <UserTable data={result.mutuals} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
