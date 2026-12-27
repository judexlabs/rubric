import type { CatalogItemMeta } from '../../catalog-types.ts';

export const QUESTIONNAIRE_META: CatalogItemMeta = {
  slug: 'questionnaire',
  title: 'Questionnaire',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Multi-step agent clarification wizard supporting single choice, multi-select, freeform input, required validation, skip actions, and progress display.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Multi-Step Wizard',
      description: 'Combines single-select, multi-select, and freeform clarification steps.',
      code: `import { useState } from 'react';
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle } from '@/components/ui/questionnaire';

export function QuestionnaireExample() {
  const [done, setDone] = useState(false);
  return (
    <Questionnaire onComplete={() => setDone(true)}>
      <QuestionnaireProgress />
      <QuestionnaireItem name="target" mode="single" required>
        <QuestionnaireTitle>Select target surface</QuestionnaireTitle>
        <QuestionnaireDescription>Choose where this component will run.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="web">
            Web App
            <QuestionnaireChoiceDescription>TanStack Start or Next.js</QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value="docs">
            Docs Site
            <QuestionnaireChoiceDescription>Static prerendered MDX</QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name="notes" mode="freeform">
        <QuestionnaireTitle>Any constraints?</QuestionnaireTitle>
        <QuestionnaireInput placeholder="Browser matrix, theme tokens, ..." />
      </QuestionnaireItem>
      <QuestionnaireError />
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <div className="flex gap-2">
          <QuestionnaireSkip />
          <QuestionnaireNext />
          <QuestionnaireSubmit />
        </div>
      </QuestionnaireActions>
      {done ? <p className="text-xs text-muted-foreground">Submitted.</p> : null}
    </Questionnaire>
  );
}`,
    },
    {
      id: 'multiple',
      title: 'Multiple Selection',
      description: 'Checkbox group allowing zero or more answers on a single step.',
      code: `import { Questionnaire, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireItem, QuestionnaireTitle } from '@/components/ui/questionnaire';

export function QuestionnaireMultipleExample() {
  return (
    <Questionnaire defaultAnswers={{ features: ['motion'] }}>
      <QuestionnaireItem name="features" mode="multiple">
        <QuestionnaireTitle>Included capabilities</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="motion">Reduced-motion springs</QuestionnaireChoice>
          <QuestionnaireChoice value="oklch">Semantic OKLCH tokens</QuestionnaireChoice>
          <QuestionnaireChoice value="a11y">ARIA roles & keyboard support</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
    </Questionnaire>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Questionnaire',
      description: 'Form root managing step progression, answers, validation, and skipped items.',
      props: [
        {
          name: 'steps',
          type: 'readonly string[]',
          description: 'Optional explicit step ordering.',
        },
        {
          name: 'onComplete',
          type: '(answers, skipped) => void',
          description: 'Invoked when submitting or skipping the final step.',
        },
      ],
    },
    {
      name: 'QuestionnaireProgress',
      description: 'Progress bar with tabular step counter.',
      props: [],
    },
    {
      name: 'QuestionnaireItem',
      description: 'Animated step panel supporting single, multiple, or freeform input.',
      props: [
        { name: 'name', type: 'string', description: 'Unique answer key for this step.' },
        {
          name: 'mode',
          type: "'single' | 'multiple' | 'freeform'",
          defaultValue: "'single'",
          description: 'Controls ARIA role and selection behavior.',
        },
        {
          name: 'required',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Requires a non-empty value before advancing or submitting.',
        },
      ],
    },
    { name: 'QuestionnaireTitle', description: 'Question heading.', props: [] },
    { name: 'QuestionnaireDescription', description: 'Helper text under title.', props: [] },
    {
      name: 'QuestionnaireChoices',
      description: 'Radio group or checkbox group container.',
      props: [],
    },
    { name: 'QuestionnaireChoice', description: 'Selectable option row.', props: [] },
    { name: 'QuestionnaireChoiceDescription', description: 'Secondary choice detail.', props: [] },
    { name: 'QuestionnaireInput', description: 'Controlled freeform textarea.', props: [] },
    {
      name: 'QuestionnaireError',
      description: 'Live alert message on validation failure.',
      props: [],
    },
    { name: 'QuestionnaireActions', description: 'Footer navigation button bar.', props: [] },
    { name: 'QuestionnairePrevious', description: 'Returns to the previous step.', props: [] },
    { name: 'QuestionnaireNext', description: 'Validates and moves to the next step.', props: [] },
    { name: 'QuestionnaireSkip', description: 'Records step as skipped and advances.', props: [] },
    {
      name: 'QuestionnaireSubmit',
      description: 'Validates active step and invokes onComplete.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['progressbar', 'radiogroup', 'radio', 'group', 'checkbox', 'alert'],
    ariaNotes: [
      'Announces validation failures via role="alert" and marks QuestionnaireInput aria-invalid.',
    ],
    keyboard: [
      { key: 'Enter / Space', behavior: 'Toggles focused choice or activates navigation buttons.' },
    ],
    focusAndMotion: [
      'Uses RUBRIC_MOTION.fade AnimatePresence transitions honoring reduced motion.',
    ],
    narrowScreenNotes: ['Wraps footer action controls gracefully on narrow viewports.'],
  },
};
