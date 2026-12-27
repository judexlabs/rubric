import type { ReactElement } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

function AccordionSingleDemo(): ReactElement {
  return (
    <Accordion defaultValue={['install']} className="w-full max-w-md">
      <AccordionItem value="install">
        <AccordionTrigger>How do I install Rubric?</AccordionTrigger>
        <AccordionContent>
          Add the @rubric namespace to components.json and run shadcn add.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="deps">
        <AccordionTrigger>Does it depend on Radix UI?</AccordionTrigger>
        <AccordionContent>
          No. Every interactive primitive builds directly on @base-ui/react.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function AccordionMultipleDemo(): ReactElement {
  return (
    <Accordion multiple defaultValue={['a', 'b']} className="w-full max-w-md">
      <AccordionItem value="a">
        <AccordionTrigger>OKLCH Tokens</AccordionTrigger>
        <AccordionContent>
          Pure neutral light and dark surfaces with optional Paper preset.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Reduced Motion</AccordionTrigger>
        <AccordionContent>
          All spring animations collapse automatically under reduced motion.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export const ACCORDION_DEMO = {
  primary: AccordionSingleDemo,
  examples: [AccordionMultipleDemo],
} as const;
