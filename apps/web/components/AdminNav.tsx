'use client';

import {
  Armchair,
  Building2,
  Percent,
  Tags,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface AdminNavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

const ADMIN_NAV_LINKS: AdminNavLink[] = [
  { href: '/admin/branches', label: 'Branches', icon: Building2 },
  { href: '/admin/cashiers', label: 'Cashiers', icon: Users },
  { href: '/admin/menu-items', label: 'Menu items', icon: UtensilsCrossed },
  { href: '/admin/menu-categories', label: 'Menu categories', icon: Tags },
  { href: '/admin/tables', label: 'Tables', icon: Armchair },
  { href: '/admin/settings', label: 'Tax & settings', icon: Percent },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin"
      className="flex gap-1 overflow-x-auto border-b bg-card p-2 md:w-56 md:shrink-0 md:flex-col md:border-r md:border-b-0 md:p-3"
    >
      {ADMIN_NAV_LINKS.map(({ href, label, icon: Icon }) => {
        const isCurrent = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
              isCurrent && 'bg-secondary text-foreground',
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
