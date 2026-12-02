import { LoaderCircle } from 'lucide-react';

export function PageLoader() {
  return (
    <div className="flex flex-1 items-center justify-center p-6" role="status">
      <LoaderCircle
        className="size-8 animate-spin text-muted-foreground"
        aria-hidden
      />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
