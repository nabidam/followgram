import { Users, UserCheck, UserMinus, UserPlus } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface StatCardsProps {
  totalFollowers: number;
  totalFollowing: number;
  mutuals: number;
  notFollowingBack: number;
}

interface StatItem {
  label: string;
  value: number;
  icon: React.ElementType;
  description: string;
}

export function StatCards({
  totalFollowers,
  totalFollowing,
  mutuals,
  notFollowingBack,
}: StatCardsProps) {
  const stats: StatItem[] = [
    {
      label: 'Followers',
      value: totalFollowers,
      icon: Users,
      description: 'People who follow you',
    },
    {
      label: 'Following',
      value: totalFollowing,
      icon: UserPlus,
      description: 'People you follow',
    },
    {
      label: 'Mutual Follows',
      value: mutuals,
      icon: UserCheck,
      description: 'You follow each other',
    },
    {
      label: 'Not Following Back',
      value: notFollowingBack,
      icon: UserMinus,
      description: 'You follow, they don\'t',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <stat.icon className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {stat.value.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
