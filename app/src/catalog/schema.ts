import type { CatalogItemMeta } from './catalog-types.ts';

export interface PropSpec {
  readonly name: string;
  readonly type: string;
  readonly defaultValue?: string;
  readonly description: string;
}

export interface ExportApiSpec {
  readonly name: string;
  readonly description: string;
  readonly inherits?: string;
  readonly props: readonly PropSpec[];
}

export interface KeyboardBinding {
  readonly key: string;
  readonly behavior: string;
}

export interface AccessibilitySpec {
  readonly roles: readonly string[];
  readonly ariaNotes: readonly string[];
  readonly keyboard: readonly KeyboardBinding[];
  readonly focusAndMotion: readonly string[];
  readonly narrowScreenNotes: readonly string[];
}

export interface ExampleSpec {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly code: string;
}

function isBlank(value: string): boolean {
  return value.trim().length === 0;
}

export function validateCatalogItemMeta(meta: CatalogItemMeta): readonly string[] {
  const errors: string[] = [];

  if (isBlank(meta.slug)) {
    errors.push('slug must be a non-empty string.');
  }
  if (isBlank(meta.title)) {
    errors.push('title must be a non-empty string.');
  }
  if (isBlank(meta.summary)) {
    errors.push('summary must be a non-empty string.');
  }

  if (meta.examples.length === 0) {
    errors.push('examples must contain at least one example.');
  } else {
    const seenIds = new Set<string>();
    for (const example of meta.examples) {
      if (isBlank(example.id)) {
        errors.push('example.id must be non-empty.');
      } else if (seenIds.has(example.id)) {
        errors.push(`Duplicate example id "${example.id}".`);
      } else {
        seenIds.add(example.id);
      }
      if (isBlank(example.title)) {
        errors.push(`Example "${example.id}" must have a non-empty title.`);
      }
      if (isBlank(example.description)) {
        errors.push(`Example "${example.id}" must have a non-empty description.`);
      }
      if (isBlank(example.code)) {
        errors.push(`Example "${example.id}" must have non-empty code.`);
      }
    }
  }

  if (meta.apis.length === 0) {
    errors.push('apis must document at least one exported symbol.');
  } else {
    const seenApiNames = new Set<string>();
    for (const api of meta.apis) {
      if (isBlank(api.name)) {
        errors.push('api.name must be non-empty.');
      } else if (seenApiNames.has(api.name)) {
        errors.push(`Duplicate api name "${api.name}".`);
      } else {
        seenApiNames.add(api.name);
      }
      if (isBlank(api.description)) {
        errors.push(`API "${api.name}" must have a non-empty description.`);
      }
      for (const prop of api.props) {
        if (isBlank(prop.name) || isBlank(prop.type) || isBlank(prop.description)) {
          errors.push(`API "${api.name}" contains an incomplete prop specification.`);
        }
      }
    }
  }

  if (meta.accessibility.roles.length === 0) {
    errors.push('accessibility.roles must contain at least one entry.');
  }
  if (meta.accessibility.ariaNotes.length === 0) {
    errors.push('accessibility.ariaNotes must contain at least one entry.');
  }
  if (meta.accessibility.keyboard.length === 0) {
    errors.push('accessibility.keyboard must contain at least one entry.');
  }
  if (meta.accessibility.focusAndMotion.length === 0) {
    errors.push('accessibility.focusAndMotion must contain at least one entry.');
  }
  if (meta.accessibility.narrowScreenNotes.length === 0) {
    errors.push('accessibility.narrowScreenNotes must contain at least one entry.');
  }

  return errors;
}
