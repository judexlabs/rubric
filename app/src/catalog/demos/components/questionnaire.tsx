import { useState, type ReactElement } from 'react';
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '@/components/ui/questionnaire';

function QuestionnaireDefaultDemo(): ReactElement {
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
            <QuestionnaireChoiceDescription>
              TanStack Start or Next.js
            </QuestionnaireChoiceDescription>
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
}

function QuestionnaireMultipleDemo(): ReactElement {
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
}

export const QUESTIONNAIRE_DEMO = {
  primary: QuestionnaireDefaultDemo,
  examples: [QuestionnaireMultipleDemo],
} as const;
