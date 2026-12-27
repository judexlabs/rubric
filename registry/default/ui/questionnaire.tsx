'use client';

import { CheckIcon } from 'lucide-react';
import { motion } from 'motion/react';
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type Context,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

export type QuestionnaireValue = string | readonly string[];
export type QuestionnaireMode = 'single' | 'multiple' | 'freeform';

interface ItemConfig {
  readonly mode: QuestionnaireMode;
  readonly required: boolean;
  readonly validate?: (value: QuestionnaireValue | undefined) => string | null;
}

interface QuestionnaireCtx {
  readonly stepIds: readonly string[];
  readonly currentIndex: number;
  readonly activeStepId: string | undefined;
  readonly answers: Readonly<Record<string, QuestionnaireValue>>;
  readonly error: string | null;
  readonly registerItem: (name: string, config: ItemConfig) => void;
  readonly setAnswer: (name: string, value: QuestionnaireValue) => void;
  readonly goPrevious: () => void;
  readonly goNext: () => void;
  readonly skipStep: () => void;
  readonly submit: () => void;
}

const QuestionnaireContext = createContext<QuestionnaireCtx | null>(null);
const ItemContext = createContext<{
  readonly name: string;
  readonly mode: QuestionnaireMode;
} | null>(null);

function useRequiredContext<T>(context: Context<T | null>, message: string): T {
  const value = useContext(context);
  if (value === null) throw new Error(message);
  return value;
}

const useQuestionnaire = (): QuestionnaireCtx =>
  useRequiredContext(
    QuestionnaireContext,
    'Questionnaire sub-components must be used within <Questionnaire />.',
  );

const useItem = (): { readonly name: string; readonly mode: QuestionnaireMode } =>
  useRequiredContext(ItemContext, 'Component must be used within <QuestionnaireItem />.');

function extractStepIds(children: ReactNode): string[] {
  const ids: string[] = [];
  for (const child of Children.toArray(children)) {
    if (
      isValidElement<{ readonly name?: string }>(child) &&
      child.type === QuestionnaireItem &&
      typeof child.props.name === 'string'
    ) {
      ids.push(child.props.name);
    }
  }
  return ids;
}

function isEmpty(value: QuestionnaireValue | undefined): boolean {
  if (value === undefined) return true;
  return typeof value === 'string' ? value.trim().length === 0 : value.length === 0;
}

export type QuestionnaireProps = Omit<ComponentProps<'form'>, 'onSubmit'> & {
  readonly steps?: readonly string[];
  readonly answers?: Readonly<Record<string, QuestionnaireValue>>;
  readonly defaultAnswers?: Readonly<Record<string, QuestionnaireValue>>;
  readonly onAnswersChange?: (answers: Record<string, QuestionnaireValue>) => void;
  readonly activeStep?: number;
  readonly defaultStep?: number;
  readonly onStepChange?: (step: number) => void;
  readonly onComplete?: (
    answers: Record<string, QuestionnaireValue>,
    skipped: readonly string[],
  ) => void;
};

export function Questionnaire({
  steps,
  answers: controlledAnswers,
  defaultAnswers,
  onAnswersChange,
  activeStep,
  defaultStep = 0,
  onStepChange,
  onComplete,
  className,
  children,
  ...props
}: QuestionnaireProps): ReactElement {
  const inferredSteps = useMemo(() => extractStepIds(children), [children]);
  const stepIds = steps ?? inferredSteps;
  const [internalAnswers, setInternalAnswers] = useState<Record<string, QuestionnaireValue>>(
    () => ({ ...defaultAnswers }),
  );
  const [internalStep, setInternalStep] = useState(defaultStep);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const configsRef = useRef<Map<string, ItemConfig>>(new Map());
  const answers = controlledAnswers ?? internalAnswers;
  const currentIndex = Math.max(
    0,
    Math.min(activeStep ?? internalStep, Math.max(stepIds.length - 1, 0)),
  );
  const activeStepId = stepIds[currentIndex];
  const propsRef = useRef({
    activeStep,
    controlledAnswers,
    onStepChange,
    onAnswersChange,
    onComplete,
  });
  propsRef.current = { activeStep, controlledAnswers, onStepChange, onAnswersChange, onComplete };
  const registerItem = useCallback((name: string, config: ItemConfig): void => {
    configsRef.current.set(name, config);
  }, []);
  const ctx = useMemo<QuestionnaireCtx>(() => {
    const setStep = (next: number): void => {
      if (propsRef.current.activeStep === undefined) setInternalStep(next);
      setError(null);
      propsRef.current.onStepChange?.(next);
    };
    const validateActive = (): boolean => {
      if (activeStepId === undefined) return true;
      const config = configsRef.current.get(activeStepId);
      const val = answers[activeStepId];
      const msg =
        config?.required && isEmpty(val)
          ? 'Please answer this question before continuing.'
          : (config?.validate?.(val) ?? null);
      setError(msg);
      return msg === null;
    };
    const goNext = (): void => {
      if (validateActive() && currentIndex < stepIds.length - 1) setStep(currentIndex + 1);
    };
    const submit = (): void => {
      if (validateActive()) propsRef.current.onComplete?.({ ...answers }, skipped);
    };
    return {
      stepIds,
      currentIndex,
      activeStepId,
      answers,
      error,
      registerItem,
      setAnswer: (name, value) => {
        const next = { ...answers, [name]: value };
        if (propsRef.current.controlledAnswers === undefined) setInternalAnswers(next);
        setError(null);
        propsRef.current.onAnswersChange?.(next);
      },
      goPrevious: () => {
        if (currentIndex > 0) setStep(currentIndex - 1);
      },
      goNext,
      skipStep: () => {
        const nextSkipped =
          activeStepId !== undefined && !skipped.includes(activeStepId)
            ? [...skipped, activeStepId]
            : skipped;
        setSkipped(nextSkipped);
        setError(null);
        if (currentIndex < stepIds.length - 1) setStep(currentIndex + 1);
        else propsRef.current.onComplete?.({ ...answers }, nextSkipped);
      },
      submit,
    };
  }, [stepIds, currentIndex, activeStepId, answers, error, skipped, registerItem]);

  return (
    <QuestionnaireContext.Provider value={ctx}>
      <form
        data-slot="questionnaire"
        onSubmit={(event) => {
          event.preventDefault();
          if (currentIndex < stepIds.length - 1) ctx.goNext();
          else ctx.submit();
        }}
        className={cn(
          'flex w-full max-w-lg flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground',
          className,
        )}
        {...props}
      >
        {children}
      </form>
    </QuestionnaireContext.Provider>
  );
}

export function QuestionnaireProgress({
  className,
  ...props
}: ComponentProps<'div'>): ReactElement {
  const { stepIds, currentIndex } = useQuestionnaire();
  const total = Math.max(stepIds.length, 1);
  const stepNumber = Math.min(currentIndex + 1, total);
  return (
    <div
      data-slot="questionnaire-progress"
      className={cn('flex items-center gap-3', className)}
      {...props}
    >
      <div
        role="progressbar"
        aria-label="Questionnaire progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={stepNumber}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <div
          style={{ transform: `scaleX(${stepNumber / total})`, transformOrigin: 'left center' }}
          className="h-full w-full rounded-full bg-primary transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]"
        />
      </div>
      <span className="text-xs text-muted-foreground rubric-numeric">
        {stepNumber} / {total}
      </span>
    </div>
  );
}

export type QuestionnaireItemProps = ComponentProps<'div'> & {
  readonly name: string;
  readonly mode?: QuestionnaireMode;
  readonly required?: boolean;
  readonly validate?: (value: QuestionnaireValue | undefined) => string | null;
};

export function QuestionnaireItem({
  name,
  mode = 'single',
  required = false,
  validate,
  className,
  children,
  ...props
}: QuestionnaireItemProps): ReactElement | null {
  const { activeStepId, registerItem } = useQuestionnaire();
  const transition = useRubricTransition(RUBRIC_MOTION.fade);
  registerItem(name, { mode, required, validate });
  const itemCtx = useMemo(() => ({ name, mode }), [name, mode]);
  if (activeStepId !== name) return null;
  return (
    <ItemContext.Provider value={itemCtx}>
      <motion.div
        key={name}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={transition}
      >
        <div
          data-slot="questionnaire-item"
          data-mode={mode}
          className={cn('flex flex-col gap-3', className)}
          {...props}
        >
          {children}
        </div>
      </motion.div>
    </ItemContext.Provider>
  );
}

export function QuestionnaireTitle({ className, ...props }: ComponentProps<'h3'>): ReactElement {
  return (
    <h3
      data-slot="questionnaire-title"
      className={cn('text-base font-medium leading-snug text-foreground', className)}
      {...props}
    />
  );
}

export function QuestionnaireDescription({
  className,
  ...props
}: ComponentProps<'p'>): ReactElement {
  return (
    <p
      data-slot="questionnaire-description"
      className={cn('text-sm leading-relaxed text-muted-foreground', className)}
      {...props}
    />
  );
}

export function QuestionnaireChoices({ className, ...props }: ComponentProps<'div'>): ReactElement {
  const { mode } = useItem();
  return (
    <div
      role={mode === 'multiple' ? 'group' : 'radiogroup'}
      data-slot="questionnaire-choices"
      className={cn('grid gap-2', className)}
      {...props}
    />
  );
}

export type QuestionnaireChoiceProps = Omit<ComponentProps<'button'>, 'value'> & {
  readonly value: string;
};

export function QuestionnaireChoice({
  value,
  className,
  children,
  onClick,
  ...props
}: QuestionnaireChoiceProps): ReactElement {
  const { answers, setAnswer } = useQuestionnaire();
  const { name, mode } = useItem();
  const current = answers[name];
  const selected = Array.isArray(current) ? current.includes(value) : current === value;
  return (
    <button
      type="button"
      role={mode === 'multiple' ? 'checkbox' : 'radio'}
      aria-checked={selected}
      data-slot="questionnaire-choice"
      data-selected={selected ? 'true' : undefined}
      onClick={(event) => {
        if (mode === 'multiple') {
          const list = Array.isArray(current) ? [...current] : [];
          setAnswer(
            name,
            list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value],
          );
        } else {
          setAnswer(name, value);
        }
        onClick?.(event);
      }}
      className={cn(
        'flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border border-border bg-background px-3.5 py-2.5 text-left text-sm text-foreground',
        'transition-[background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
        'hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45',
        'data-[selected=true]:border-primary data-[selected=true]:bg-accent',
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 flex size-4 shrink-0 items-center justify-center border border-input',
          mode === 'multiple' ? 'rounded-[4px]' : 'rounded-full',
          selected && 'border-primary bg-primary text-primary-foreground',
        )}
      >
        {selected ? <CheckIcon className="size-3" /> : null}
      </span>
    </button>
  );
}

export function QuestionnaireChoiceDescription({
  className,
  ...props
}: ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="questionnaire-choice-description"
      className={cn('text-xs leading-normal text-muted-foreground', className)}
      {...props}
    />
  );
}

export function QuestionnaireInput({
  className,
  onChange,
  ...props
}: Omit<ComponentProps<'textarea'>, 'value'>): ReactElement {
  const { answers, setAnswer, error } = useQuestionnaire();
  const { name } = useItem();
  const value = typeof answers[name] === 'string' ? answers[name] : '';
  return (
    <textarea
      data-slot="questionnaire-input"
      value={value}
      aria-invalid={error !== null ? true : undefined}
      onChange={(event) => {
        setAnswer(name, event.target.value);
        onChange?.(event);
      }}
      className={cn(
        'flex min-h-20 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground',
        'outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45',
        'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
        className,
      )}
      {...props}
    />
  );
}

export function QuestionnaireError({
  className,
  ...props
}: ComponentProps<'p'>): ReactElement | null {
  const { error } = useQuestionnaire();
  return error === null ? null : (
    <p
      role="alert"
      data-slot="questionnaire-error"
      className={cn('text-xs font-medium text-destructive', className)}
      {...props}
    >
      {error}
    </p>
  );
}

export function QuestionnaireActions({ className, ...props }: ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="questionnaire-actions"
      className={cn('flex flex-wrap items-center justify-between gap-2 pt-2', className)}
      {...props}
    />
  );
}

function StepButton(
  slot: string,
  action: () => void,
  { onClick, ...props }: ButtonProps,
): ReactElement {
  return (
    <Button
      type="button"
      data-slot={slot}
      onClick={(e) => {
        action();
        onClick?.(e);
      }}
      {...props}
    />
  );
}

export function QuestionnairePrevious(props: ButtonProps): ReactElement {
  const { currentIndex, goPrevious } = useQuestionnaire();
  return StepButton('questionnaire-previous', goPrevious, {
    variant: 'outline',
    disabled: currentIndex === 0,
    children: 'Back',
    ...props,
  });
}

export function QuestionnaireSkip(props: ButtonProps): ReactElement {
  const { skipStep } = useQuestionnaire();
  return StepButton('questionnaire-skip', skipStep, {
    variant: 'ghost',
    children: 'Skip',
    ...props,
  });
}

export function QuestionnaireNext(props: ButtonProps): ReactElement | null {
  const { currentIndex, stepIds, goNext } = useQuestionnaire();
  return currentIndex >= stepIds.length - 1
    ? null
    : StepButton('questionnaire-next', goNext, { children: 'Next', ...props });
}

export function QuestionnaireSubmit(props: ButtonProps): ReactElement | null {
  const { currentIndex, stepIds, submit } = useQuestionnaire();
  return currentIndex < stepIds.length - 1
    ? null
    : StepButton('questionnaire-submit', submit, { children: 'Submit', ...props });
}
