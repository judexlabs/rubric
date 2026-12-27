import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@/components/ui/button-group';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';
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
import { Label } from '@/components/ui/label';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Spinner } from '@/components/ui/spinner';

afterEach(() => {
  cleanup();
});

describe('Wave 1 static & structural primitives', () => {
  it('renders Label linked to an input control', () => {
    render(
      <div>
        <Label htmlFor="email-field">Email address</Label>
        <input id="email-field" type="email" />
      </div>,
    );
    expect(screen.getByLabelText('Email address').id).toBe('email-field');
  });

  it('renders Spinner with status role and default accessible label', () => {
    render(<Spinner size="lg" />);
    const spinner = screen.getByRole('status', { name: 'Loading' });
    expect(spinner.getAttribute('data-slot')).toBe('spinner');
  });

  it('renders Empty with icon media, heading, description, and action content', () => {
    render(
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <span>!</span>
          </EmptyMedia>
          <EmptyTitle>No results</EmptyTitle>
          <EmptyDescription>Try adjusting your filters.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button type="button">Reset</Button>
        </EmptyContent>
      </Empty>,
    );
    expect(screen.getByText('No results')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDefined();
  });

  it('renders AspectRatio with inline CSS aspectRatio', () => {
    const { container } = render(
      <AspectRatio ratio={4 / 3}>
        <span>Frame</span>
      </AspectRatio>,
    );
    const el = container.querySelector<HTMLElement>('[data-slot="aspect-ratio"]');
    expect(Number.parseFloat(el?.style.aspectRatio ?? '0')).toBeCloseTo(4 / 3, 4);
  });

  it('renders ButtonGroup with group role, text addon, and separator', () => {
    render(
      <ButtonGroup>
        <ButtonGroupText>Actions</ButtonGroupText>
        <Button type="button">Save</Button>
        <ButtonGroupSeparator />
        <Button type="button">Share</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole('group')).toBeDefined();
    expect(screen.getByText('Actions')).toBeDefined();
    expect(screen.getByRole('separator')).toBeDefined();
  });

  it('focuses InputGroup control when clicking addon text and ignores button clicks', async () => {
    const user = userEvent.setup();
    let clicks = 0;
    render(
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Website URL" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={() => (clicks += 1)}>Copy</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );

    await user.click(screen.getByText('https://'));
    expect(document.activeElement).toBe(screen.getByLabelText('Website URL'));

    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(clicks).toBe(1);

    render(
      <InputGroup>
        <InputGroupTextarea aria-label="Notes" />
      </InputGroup>,
    );
    expect(screen.getByLabelText('Notes')).toBeDefined();
  });

  it('renders ItemGroup and polymorphic Item via Base UI render prop', () => {
    render(
      <ItemGroup>
        <Item variant="outline" render={<a href="#profile" />}>
          <ItemMedia variant="icon">
            <span>A</span>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Profile</ItemTitle>
            <ItemDescription>Manage account details.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <span>Open</span>
          </ItemActions>
        </Item>
        <ItemSeparator />
      </ItemGroup>,
    );
    const link = screen.getByRole('link', { name: /profile/i });
    expect(link.getAttribute('href')).toBe('#profile');
    expect(link.getAttribute('data-slot')).toBe('item');
  });

  it('renders Breadcrumb semantics with aria-current page', () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Settings</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeDefined();
    expect(screen.getByText('Settings').getAttribute('aria-current')).toBe('page');
  });

  it('renders Pagination with active page aria-current and nav labels', () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#p1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#p1">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#p2" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#p3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    );
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeDefined();
    expect(screen.getByRole('link', { name: '2' }).getAttribute('aria-current')).toBe('page');
  });
});
