import { t } from 'i18next';
import * as Yup from 'yup';

interface BasePasswordValidatorOptions {
  label: string;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
  strong?: boolean;
  matchedField?: string;
}

interface BaseStringValidatorOptions {
  label: string;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
  isEmail?: boolean;
  matchedField?: string;
}

type BaseDateValidatorOptions = {
  label: string;
  required?: boolean;
  minDate?: string | Date;
  maxDate?: string | Date;
} & ({ startDateField?: string } | { endDateField?: string });

export const basePasswordValidator = ({
  label,
  required,
  minLength,
  maxLength,
  strong,
  matchedField,
}: BasePasswordValidatorOptions) => {
  let validator = Yup.string();

  if (required) {
    validator = validator.required(
      t('common_validation.field_is_not_empty', { field: label }),
    );
  }

  if (minLength) {
    validator = validator.min(
      minLength,
      t('common_validation.string_min_length', {
        min: minLength,
        field: label,
      }),
    );
  }

  if (maxLength) {
    validator = validator.max(
      maxLength,
      t('common_validation.string_max_length', {
        max: maxLength,
        field: label,
      }),
    );
  }

  if (strong) {
    validator = validator.matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/,
      t('common_validation.strong_password', { min: minLength }),
    );
  }

  if (matchedField) {
    validator = validator.oneOf(
      [Yup.ref(matchedField)],
      t('common_validation.field_not_matched', { field: label }),
    );
  }

  return validator;
};

export const baseStringValidator = ({
  label,
  minLength,
  maxLength,
  required,
  isEmail,
  matchedField,
}: BaseStringValidatorOptions) => {
  let validator = Yup.string();

  if (required) {
    validator = validator.required(
      t('common_validation.field_is_not_empty', { field: label }),
    );
  }

  if (isEmail) {
    validator = validator.email(t('common_validation.invalid_email'));
  }

  if (minLength) {
    validator = validator.min(
      minLength,
      t('common_validation.string_min_length', {
        min: minLength,
        field: label,
      }),
    );
  }

  if (maxLength) {
    validator = validator.max(
      maxLength,
      t('common_validation.string_max_length', {
        max: maxLength,
        field: label,
      }),
    );
  }

  if (matchedField) {
    validator = validator.oneOf(
      [Yup.ref(matchedField)],
      t('common_validation.field_not_matched', { field: label }),
    );
  }

  return validator;
};

export const baseDateValidator = ({
  label,
  required,
  minDate,
  maxDate,
  ...restFields
}: BaseDateValidatorOptions) => {
  let validator = Yup.date();
  if (required) {
    validator = validator.required(
      t('common_validation.field_is_not_empty', { field: label }),
    );
  }

  if (minDate) {
    validator = validator.min(
      minDate,
      t('common_validation.date_after', { date: minDate, field: label }),
    );
  }

  if (maxDate) {
    validator = validator.max(
      maxDate,
      t('common_validation.date_before', { date: maxDate, field: label }),
    );
  }

  if ('startDateField' in restFields && restFields.startDateField) {
    validator = validator.min(
      Yup.ref(restFields.startDateField),
      t('common_validation.end_date_after_start_date'),
    );
  }

  if ('endDateField' in restFields && restFields.endDateField) {
    validator = validator.max(
      Yup.ref(restFields.endDateField),
      t('common_validation.start_date_before_end_date'),
    );
  }

  return validator;
};
