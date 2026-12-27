import { Loader2Icon } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';
import { cn } from '@/lib/utils';

export type SpinnerSize = 'sm' | 'default' | 'lg';

const SPINNER_SIZE_CLASS: Record<SpinnerSize, string> = {
  sm: 'size-3.5',
  default: 'size-4',
  lg: 'size-6',
};

export type SpinnerProps = Omit<ComponentProps<'svg'>, 'children'> & {
  readonly size?: SpinnerSize;
};

export function Spinner({
  className,
  size = 'default',
  'aria-label': ariaLabel = 'Loading',
  ...props
}: SpinnerProps): ReactElement {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label={ariaLabel}
      className={cn('shrink-0 animate-spin text-current', SPINNER_SIZE_CLASS[size], className)}
      {...props}
    />
  );
}
