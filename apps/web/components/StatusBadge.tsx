import { Badge } from '@/components/ui/badge';

export function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? 'secondary' : 'outline'}>
      {isActive ? 'Active' : 'Inactive'}
    </Badge>
  );
}
