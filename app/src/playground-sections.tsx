import {
  BookOpenIcon,
  InfoIcon,
  LayersIcon,
  PaletteIcon,
  SearchIcon,
  SparklesIcon,
} from 'lucide-react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { Callout } from '@/components/rubric/docs/callout';
import { DocsCard, DocsCardGrid } from '@/components/rubric/docs/card-grid';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { DocsBadge } from '@/components/rubric/docs/docs-badge';
import { DocsTabItem, DocsTabs } from '@/components/rubric/docs/docs-tabs';
import { ResponsiveTable } from '@/components/rubric/docs/responsive-table';
import { Steps } from '@/components/rubric/docs/steps';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
import { Input } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { REGISTRY_URL, UI_PRIMITIVES } from './playground-data';
import { PlaygroundOverlays } from './playground-overlays';

type PresetMode = 'neutral' | 'paper';
type DensityMode = 'default' | 'compact';

interface PlaygroundSectionsProps {
  readonly preset: PresetMode;
  readonly density: DensityMode;
  readonly onPresetChange: (preset: PresetMode) => void;
  readonly onDensityChange: (density: DensityMode) => void;
  readonly onOpenSearch: () => void;
  readonly onSelectSection: (href: string) => void;
}

function isPresetMode(value: unknown): value is PresetMode {
  return value === 'neutral' || value === 'paper';
}

export function PlaygroundSections({
  preset,
  density,
  onPresetChange,
  onDensityChange,
  onOpenSearch,
  onSelectSection,
}: PlaygroundSectionsProps): ReactElement {
  const [noteText, setNoteText] = useState('Neutral OKLCH surfaces with reduced-motion support.');

  const renderCardLink = ({
    href,
    className,
    children,
  }: {
    readonly href: string;
    readonly className: string;
    readonly children: ReactNode;
  }): ReactElement => (
    <a
      href={href}
      className={className}
      onClick={() => {
        onSelectSection(href);
      }}
    >
      {children}
    </a>
  );

  return (
    <>
      <section aria-labelledby="overview">
        <h2 id="overview">Overview</h2>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <DocsBadge text="Default" variant="default" />
          <DocsBadge text="Note" variant="note" />
          <DocsBadge text="Tip" variant="tip" />
          <DocsBadge text="Caution" variant="caution" />
          <DocsBadge text="Danger" variant="danger" />
        </div>
        <Steps>
          <ol>
            <li>
              <strong>Install the style layer</strong> to add neutral OKLCH tokens and compact
              density variables.
              <CodeBlock data-title="pnpm" data-lang="bash">
                <code>npx shadcn@latest add https://rubric.judexlabs.com/r/style.json</code>
              </CodeBlock>
            </li>
            <li>
              <strong>Add standalone primitives</strong> or install the full 16-file docs shell.
              <CodeBlock data-title="pnpm" data-lang="bash">
                <code>npx shadcn@latest add https://rubric.judexlabs.com/r/docs.json</code>
              </CodeBlock>
            </li>
          </ol>
        </Steps>
        <DocsCardGrid>
          <DocsCard
            title="@rubric/style"
            description="Pure neutral OKLCH tokens, density heights, and typography styles."
            icon={<SparklesIcon aria-hidden="true" />}
            href="#tokens"
            renderLink={renderCardLink}
          />
          <DocsCard
            title="@rubric/theme-paper"
            description="Warm paper light and obsidian dark override preset."
            icon={<PaletteIcon aria-hidden="true" />}
            href="#tokens"
            renderLink={renderCardLink}
          />
          <DocsCard
            title="Layer 1 Primitives"
            description="Twenty standalone @base-ui/react and motion components."
            icon={<LayersIcon aria-hidden="true" />}
            href="#controls"
            renderLink={renderCardLink}
          />
          <DocsCard
            title="@rubric/docs"
            description="Layout shell, TOC, safe search dialog, and theme switcher."
            icon={<BookOpenIcon aria-hidden="true" />}
            href="#docs-kit"
            renderLink={renderCardLink}
          />
        </DocsCardGrid>
      </section>

      <section aria-labelledby="tokens">
        <h2 id="tokens">Tokens &amp; Status</h2>
        <div className="mb-4 flex flex-wrap gap-2">
          <Badge variant="default">Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>
        <div className="my-4 grid gap-3">
          <Alert>
            <InfoIcon aria-hidden="true" />
            <AlertTitle>Neutral Surface Hierarchy</AlertTitle>
            <AlertDescription>
              Toggle Neutral / Paper or Light / Dark in the top bar to inspect live OKLCH tokens.
            </AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <InfoIcon aria-hidden="true" />
            <AlertTitle>Destructive Accent</AlertTitle>
            <AlertDescription>
              Vermilion stays reserved for destructive actions and validation errors.
            </AlertDescription>
          </Alert>
        </div>
        <Callout type="note">Pure neutral OKLCH chrome with zero external font CDNs.</Callout>
        <Callout type="tip">Switch density to Compact to shrink control heights globally.</Callout>
        <Callout type="caution">Keep reduced-motion fallbacks active on all springs.</Callout>
        <Callout type="danger">Never ship raw HTML strings or unsanitized search URLs.</Callout>
      </section>

      <section aria-labelledby="controls">
        <h2 id="controls">Controls &amp; Forms</h2>
        <Card className="my-5">
          <CardHeader>
            <CardTitle>Interactive Controls</CardTitle>
            <CardDescription>
              Buttons, inputs, density switch, preset radios, and skeleton placeholders.
            </CardDescription>
            <CardAction>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Token guidance"
                    />
                  }
                >
                  <InfoIcon aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>Use semantic tokens only</TooltipContent>
              </Tooltip>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <Button type="button">Primary</Button>
              <Button type="button" variant="secondary">
                Secondary
              </Button>
              <Button type="button" variant="outline">
                Outline
              </Button>
              <Button type="button" variant="ghost">
                Ghost
              </Button>
              <Button type="button" variant="destructive">
                Destructive
              </Button>
              <Button type="button" variant="link">
                Link
              </Button>
            </div>
            <Separator />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                Registry URL
                <Input
                  value={REGISTRY_URL}
                  readOnly
                  aria-label="Registry endpoint URL"
                  className="font-mono text-xs"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                Release Note
                <Textarea
                  value={noteText}
                  onChange={(event) => {
                    setNoteText(event.target.value);
                  }}
                  aria-label="Release note"
                  className="min-h-14"
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                <span className="text-sm font-medium">Compact density</span>
                <Switch
                  checked={density === 'compact'}
                  aria-label="Toggle compact density"
                  onCheckedChange={(checked) => {
                    onDensityChange(checked ? 'compact' : 'default');
                  }}
                />
              </div>
              <RadioGroup
                aria-label="Surface preset"
                value={preset}
                onValueChange={(nextValue) => {
                  if (isPresetMode(nextValue)) {
                    onPresetChange(nextValue);
                  }
                }}
                className="flex flex-row items-center gap-4 rounded-lg border border-border p-3"
              >
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <RadioGroupItem value="neutral" aria-label="Neutral preset" />
                  <span>Neutral</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <RadioGroupItem value="paper" aria-label="Paper preset" />
                  <span>Paper</span>
                </label>
              </RadioGroup>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-2/5" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="justify-between border-t border-border text-xs text-muted-foreground">
            <span>
              Shortcut: <Kbd>⌘</Kbd> <Kbd>K</Kbd>
            </span>
            <CopyButton text={noteText} label="Copy release note" />
          </CardFooter>
        </Card>
      </section>

      <PlaygroundOverlays preset={preset} onOpenSearch={onOpenSearch} />

      <section aria-labelledby="data-display">
        <h2 id="data-display">Data &amp; Navigation</h2>
        <DocsTabs
          items={[
            { value: 'pnpm', label: 'pnpm' },
            { value: 'npm', label: 'npm' },
          ]}
        >
          <DocsTabItem value="pnpm">
            <CodeBlock data-title="pnpm" data-lang="bash">
              <code>pnpm dlx shadcn@latest add https://rubric.judexlabs.com/r/button.json</code>
            </CodeBlock>
          </DocsTabItem>
          <DocsTabItem value="npm">
            <CodeBlock data-title="npm" data-lang="bash">
              <code>npx shadcn@latest add https://rubric.judexlabs.com/r/button.json</code>
            </CodeBlock>
          </DocsTabItem>
        </DocsTabs>
        <ResponsiveTable label="Rubric registry layers">
          <Table className="my-0">
            <TableCaption>Core registry artifacts served from /r/*.json.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-mono text-xs">style</TableCell>
                <TableCell>registry:style</TableCell>
                <TableCell>Neutral OKLCH tokens, density, prose layer</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono text-xs">theme-paper</TableCell>
                <TableCell>registry:theme</TableCell>
                <TableCell>Paper light and obsidian dark preset</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-mono text-xs">docs</TableCell>
                <TableCell>registry:block</TableCell>
                <TableCell>16-file documentation shell and MDX nodes</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </ResponsiveTable>
        <ScrollArea className="my-5 h-36 rounded-lg border border-border bg-card">
          <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
            {UI_PRIMITIVES.map((item) => (
              <Badge key={item} variant="secondary" className="w-full justify-start font-mono">
                {item}
              </Badge>
            ))}
          </div>
        </ScrollArea>
      </section>

      <section aria-labelledby="docs-kit">
        <h2 id="docs-kit">Docs Kit</h2>
        <Card className="my-5">
          <CardHeader>
            <CardTitle>DocsSearchDialog</CardTitle>
            <CardDescription>
              Safe client-side search rendering marked excerpts via{' '}
              <code>renderSafeMarkedExcerpt</code>.
            </CardDescription>
          </CardHeader>
          <CardFooter className="gap-2">
            <Button type="button" onClick={onOpenSearch}>
              <SearchIcon className="size-4" aria-hidden="true" />
              Launch Search Dialog
            </Button>
          </CardFooter>
        </Card>
      </section>
    </>
  );
}
