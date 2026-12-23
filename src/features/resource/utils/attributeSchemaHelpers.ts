import {
  AttributeFieldType,
  AttributeSchemaField,
  ResourceCategory,
} from '../types';

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
  THE_THAO: 'Thể thao',
  HOC_TAP: 'Học tập & Phòng họp',
};

const VALID_FIELD_TYPES: ReadonlySet<string> = new Set([
  'select',
  'boolean',
  'number',
  'text',
]);

export function parseAttributeSchema(
  rawSchema?: Array<Record<string, unknown>> | null,
): AttributeSchemaField[] {
  if (!Array.isArray(rawSchema)) {
    return [];
  }

  const fields: AttributeSchemaField[] = [];
  for (const item of rawSchema) {
    if (!item || typeof item !== 'object') {
      continue;
    }
    const rawKey = typeof item.key === 'string' ? item.key.trim() : '';
    if (!rawKey) {
      continue;
    }
    const rawLabel =
      typeof item.label === 'string' && item.label.trim().length > 0
        ? item.label.trim()
        : rawKey;
    const rawType = typeof item.type === 'string' ? item.type.toLowerCase() : 'text';
    const type: AttributeFieldType = VALID_FIELD_TYPES.has(rawType)
      ? (rawType as AttributeFieldType)
      : 'text';

    const options = Array.isArray(item.options)
      ? item.options.filter((opt): opt is string => typeof opt === 'string' && opt.trim().length > 0)
      : undefined;

    fields.push({
      key: rawKey,
      label: rawLabel,
      type,
      options,
      required: item.required === true,
      placeholder:
        typeof item.placeholder === 'string' ? item.placeholder : undefined,
    });
  }

  return fields;
}

export function buildAttributesForSchema(
  fields: AttributeSchemaField[],
  existing?: Record<string, unknown> | null,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const field of fields) {
    const prevValue = existing?.[field.key];
    if (field.type === 'boolean') {
      result[field.key] = Boolean(prevValue);
    } else if (field.type === 'number') {
      if (typeof prevValue === 'number' && !Number.isNaN(prevValue)) {
        result[field.key] = prevValue;
      } else {
        result[field.key] = '';
      }
    } else if (typeof prevValue === 'string') {
      result[field.key] = prevValue;
    } else {
      result[field.key] = '';
    }
  }
  return result;
}

export function cleanAttributesForPayload(
  fields: AttributeSchemaField[],
  rawValues: Record<string, unknown>,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  for (const field of fields) {
    const value = rawValues[field.key];
    if (field.type === 'boolean') {
      payload[field.key] = Boolean(value);
      continue;
    }
    if (field.type === 'number') {
      if (value === '' || value === null || value === undefined) {
        continue;
      }
      const num = Number(value);
      if (!Number.isNaN(num)) {
        payload[field.key] = num;
      }
      continue;
    }
    if (typeof value === 'string' && value.trim().length > 0) {
      payload[field.key] = value.trim();
    }
  }

  return payload;
}

export function formatAttributeBadges(
  attributes: Record<string, unknown> | null | undefined,
  rawSchema?: Array<Record<string, unknown>> | null,
): string[] {
  if (!attributes || typeof attributes !== 'object') {
    return [];
  }

  const schemaFields = parseAttributeSchema(rawSchema);
  const schemaByKey = new Map(schemaFields.map(field => [field.key, field]));
  const badges: string[] = [];

  for (const [key, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === '') {
      continue;
    }
    const field = schemaByKey.get(key);
    const label = field?.label ?? key;

    if (typeof value === 'boolean') {
      if (value) {
        badges.push(label);
      }
      continue;
    }

    badges.push(`${label}: ${String(value)}`);
  }

  return badges;
}
