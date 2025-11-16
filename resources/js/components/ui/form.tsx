import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Lightweight form primitives to standardize spacing and structure.
 * Wrap each field group with FormItem, and wrap the actual control with FormControl.
 */

export function FormItem({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('space-y-1', className)}
      {...props}
    />
  );
}

export function FormControl({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('', className)}
      {...props}
    />
  );
}