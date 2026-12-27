import type { ComponentProps, CSSProperties, ReactElement } from 'react';
import { cn } from '@/lib/utils';

export type AspectRatioProps = ComponentProps<'div'> & {
  readonly ratio?: number;
};

export function AspectRatio({
  ratio = 16 / 9,
  className,
  style,
  ...props
}: AspectRatioProps): ReactElement {
  const mergedStyle: CSSProperties = {
    aspectRatio: String(ratio),
    ...style,
  };

  return (
    <div
      data-slot="aspect-ratio"
      style={mergedStyle}
      className={cn('relative w-full overflow-hidden', className)}
      {...props}
    />
  );
}
