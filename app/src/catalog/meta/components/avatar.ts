import type { CatalogItemMeta } from '../../catalog-types.ts';

export const AVATAR_META: CatalogItemMeta = {
  slug: 'avatar',
  title: 'Avatar',
  kind: 'component',
  group: 'layout-data',
  summary:
    'User avatar primitive built on Base UI Avatar with graceful fallback initials, status dot badge, and overlapping groups.',
  previewMode: 'container',
  examples: [
    {
      id: 'sizes',
      title: 'Sizes & Status Badge',
      description: 'Small, default, and large avatars with fallback text and presence badge.',
      code: `import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar';

export function AvatarSizesExample() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="sm"><AvatarFallback>SM</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>JL</AvatarFallback><AvatarBadge /></Avatar>
      <Avatar size="lg"><AvatarFallback>LG</AvatarFallback></Avatar>
    </div>
  );
}`,
    },
    {
      id: 'group',
      title: 'Overlapping Group',
      description: 'Stack multiple avatars with ring separation and overflow counter.',
      code: `import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar';

export function AvatarGroupExample() {
  return (
    <AvatarGroup>
      <Avatar><AvatarFallback>AL</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>BK</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>CM</AvatarFallback></Avatar>
      <AvatarGroupCount>+4</AvatarGroupCount>
    </AvatarGroup>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Avatar',
      description: 'Root container built on @base-ui/react/avatar.',
      props: [
        {
          name: 'size',
          type: "'sm' | 'default' | 'lg'",
          defaultValue: "'default'",
          description: 'Avatar diameter preset.',
        },
      ],
    },
    {
      name: 'AvatarImage',
      description: 'Image slot rendered once loaded.',
      props: [
        { name: 'src', type: 'string', description: 'Image URL.' },
        { name: 'alt', type: 'string', description: 'Accessible alt description.' },
      ],
    },
    {
      name: 'AvatarFallback',
      description: 'Fallback initials or icon shown when image is absent or fails.',
      props: [
        {
          name: 'delay',
          type: 'number',
          description: 'Optional delay before displaying fallback.',
        },
      ],
    },
    {
      name: 'AvatarBadge',
      description: 'Corner status indicator dot scaled to parent size.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'AvatarGroup',
      description: 'Overlapping horizontal stack container.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'AvatarGroupCount',
      description: 'Tabular counter bubble for remaining members.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
  ],
  accessibility: {
    roles: ['img (when AvatarImage loads)', 'presentation fallback'],
    ariaNotes: [
      'Always supply meaningful alt text on AvatarImage or aria-label on Avatar when conveying identity.',
    ],
    keyboard: [{ key: 'None', behavior: 'Non-interactive display component.' }],
    focusAndMotion: ['Base UI manages image preloading cleanly with zero layout jump.'],
    narrowScreenNotes: ['Uses shrink-0 so avatars remain circular inside tight flex rows.'],
  },
};
