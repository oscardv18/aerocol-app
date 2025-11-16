import { router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { Column } from '@tanstack/react-table';

type DataTableColumnHeaderProps<TData, TValue> = {
  column: Column<TData, TValue>;
  title: string;
  filters?: Record<string, any>;
  className?: string;
};

/**
 * Server-driven sorting header for TanStack Table.
 * - Does NOT trigger client-side sorting.
 * - Uses Inertia router to reload with sort/direction query params.
 */
export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  filters,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  const currentSort = (filters?.sort as string) ?? null;
  const currentDirection = (filters?.direction as string) ?? 'desc';

  let Icon = ChevronsUpDown;
  if (currentSort === column.id) {
    Icon = currentDirection === 'asc' ? ArrowUp : ArrowDown;
  }

  function onSortToggle() {
    const path = window.location.pathname;
    const nextDirection =
      currentSort === column.id ? (currentDirection === 'asc' ? 'desc' : 'asc') : 'asc';

    const query = {
      ...(filters || {}),
      sort: column.id,
      direction: nextDirection,
    };

    router.get(path, query, { preserveState: true, preserveScroll: true });
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 px-2"
        onClick={onSortToggle}
      >
        <span>{title}</span>
        <Icon className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}