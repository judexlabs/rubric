import type { ReactElement } from 'react';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

function TableTokenSummaryDemo(): ReactElement {
  return (
    <div className="w-full max-w-lg rounded-lg border border-border bg-card p-2">
      <Table>
        <TableCaption>Core semantic surface tokens in OKLCH.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Token</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Layer</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-mono text-xs">--background</TableCell>
            <TableCell>Canvas surface</TableCell>
            <TableCell>Base</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-mono text-xs">--card</TableCell>
            <TableCell>Elevated panel</TableCell>
            <TableCell>Surface</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-mono text-xs">--border</TableCell>
            <TableCell>Hairline divider</TableCell>
            <TableCell>Stroke</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

function TableSummaryFooterDemo(): ReactElement {
  return (
    <div className="w-full max-w-lg rounded-lg border border-border bg-card p-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Registry Layer</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Items</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow data-state="selected">
            <TableCell>UI Primitives</TableCell>
            <TableCell className="font-mono text-xs">registry:ui</TableCell>
            <TableCell className="text-right">60</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Composable Blocks</TableCell>
            <TableCell className="font-mono text-xs">registry:block</TableCell>
            <TableCell className="text-right">7</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total installable items</TableCell>
            <TableCell className="text-right">67</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}

export const TABLE_DEMO = {
  primary: TableTokenSummaryDemo,
  examples: [TableSummaryFooterDemo],
} as const;
