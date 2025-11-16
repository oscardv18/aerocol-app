import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

export function Pagination({
  className,
  ...props
}: React.ComponentProps<'nav'>) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className={cn('w-full', className)}
      {...props}
    />
  );
}

export function PaginationContent({
  className,
  ...props
}: React.ComponentProps<'ul'>) {
  return (
    <ul
      className={cn(
        'flex flex-row flex-wrap items-center justify-center gap-1',
        className,
      )}
      {...props}
    />
  );
}

export function PaginationItem({
  className,
  ...props
}: React.ComponentProps<'li'>) {
  return (
    <li
      className={cn(
        'list-none',
        className,
      )}
      {...props}
    />
  );
}

export function PaginationLink({
  className,
  isActive = false,
  asChild = false,
  ...props
}: React.ComponentProps<'a'> & {
  isActive?: boolean;
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot : 'a';
  return (
    <Comp
      className={cn(
        'inline-flex select-none items-center justify-center rounded-md border px-3 py-2 text-sm transition-colors',
        'hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring',
        'disabled:pointer-events-none disabled:opacity-50',
        isActive
          ? 'bg-primary text-primary-foreground border-primary'
          : 'bg-background text-foreground',
        className,
      )}
      {...props}
    />
  );
}