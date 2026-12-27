import { ChevronRightIcon, ShieldCheckIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '@/components/ui/item';

function ItemGroupDemo(): ReactElement {
  return (
    <ItemGroup className="w-full max-w-md rounded-xl border border-border p-1">
      <Item size="sm">
        <ItemMedia variant="icon">
          <ShieldCheckIcon aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Two-factor auth</ItemTitle>
          <ItemDescription>Require a verification code at sign in.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button type="button" variant="outline" size="xs">
            Manage
          </Button>
        </ItemActions>
      </Item>
      <ItemSeparator />
      <Item size="sm" variant="muted">
        <ItemContent>
          <ItemTitle>Audit exports</ItemTitle>
          <ItemDescription>Download JSON snapshots of recent activity.</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  );
}

function ItemLinkDemo(): ReactElement {
  return (
    <Item
      variant="outline"
      className="w-full max-w-md"
      render={
        <a
          href="#item-demo"
          onClick={(event) => {
            event.preventDefault();
          }}
        />
      }
    >
      <ItemContent>
        <ItemTitle>Documentation</ItemTitle>
        <ItemDescription>Read installation steps and token specs.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <ChevronRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
      </ItemActions>
    </Item>
  );
}

export const ITEM_DEMO = {
  primary: ItemGroupDemo,
  examples: [ItemLinkDemo],
} as const;
