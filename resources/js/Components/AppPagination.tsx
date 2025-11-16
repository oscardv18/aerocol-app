import { Link } from '@inertiajs/react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import { cn } from '@/lib/utils';

type PaginationLinkItem = {
  url: string | null;
  label: string;
  active: boolean;
};

export default function AppPagination({ links }: { links: PaginationLinkItem[] }) {
  if (!Array.isArray(links) || links.length === 0) {
    return null;
  }

  return (
    <Pagination>
      <PaginationContent>
        {links.map((link, idx) => (
          <PaginationItem
            key={idx}
            className={cn(link.url ? '' : 'opacity-50 pointer-events-none')}
          >
            <PaginationLink isActive={!!link.active} asChild>
              <Link
                href={link.url || '#'}
                dangerouslySetInnerHTML={{ __html: link.label }}
              />
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  );
}