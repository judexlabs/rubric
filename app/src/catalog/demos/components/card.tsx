import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

function CardHeaderActionDemo(): ReactElement {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Registry Release</CardTitle>
        <CardDescription>Static JSON artifacts compiled from registry.json.</CardDescription>
        <CardAction>
          <Badge variant="success">Synced</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Each primitive ships with standalone Tailwind v4 classes and semantic OKLCH variables.
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t border-border">
        <Button type="button" variant="ghost" size="sm">
          Inspect JSON
        </Button>
        <Button type="button" size="sm">
          Install item
        </Button>
      </CardFooter>
    </Card>
  );
}

function CardMinimalSummaryDemo(): ReactElement {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Zero Runtime Theme Lock-in</CardTitle>
        <CardDescription>
          Switch Neutral and Paper surfaces via CSS custom properties.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Surface, border, and foreground contrasts remain WCAG AA compliant across light and dark
        modes.
      </CardContent>
    </Card>
  );
}

export const CARD_DEMO = {
  primary: CardHeaderActionDemo,
  examples: [CardMinimalSummaryDemo],
} as const;
