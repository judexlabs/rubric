import type { ComponentProps, ReactElement } from 'react';
import { cn } from '@/lib/utils';

export type MessageProps = ComponentProps<'article'> & {
  readonly from?: 'user' | 'assistant' | 'system';
};

export function Message({ className, from = 'assistant', ...props }: MessageProps): ReactElement {
  return (
    <article
      data-slot="message"
      data-from={from}
      className={cn(
        'group/message flex w-full min-w-0 gap-3',
        from === 'user' && 'flex-row-reverse',
        from === 'system' && 'justify-center',
        className,
      )}
      {...props}
    />
  );
}

export function MessageGroup({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="message-group"
      className={cn('flex w-full min-w-0 flex-col gap-4', className)}
      {...props}
    />
  );
}

export function MessageAvatar({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="message-avatar"
      className={cn('flex size-8 shrink-0 items-center justify-center pt-0.5', className)}
      {...props}
    />
  );
}

export function MessageHeader({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="message-header"
      className={cn(
        'flex flex-wrap items-center gap-2 text-xs text-muted-foreground',
        'group-data-[from=user]/message:justify-end',
        className,
      )}
      {...props}
    />
  );
}

export function MessageContent({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="message-content"
      className={cn(
        'flex min-w-0 flex-1 flex-col gap-1.5 text-sm leading-relaxed text-foreground',
        'group-data-[from=user]/message:items-end',
        className,
      )}
      {...props}
    />
  );
}

export function MessageFooter({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="message-footer"
      className={cn(
        'flex flex-wrap items-center gap-1.5 pt-0.5 text-xs text-muted-foreground',
        'group-data-[from=user]/message:justify-end',
        className,
      )}
      {...props}
    />
  );
}
