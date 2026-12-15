import * as yup from 'yup';
import { basePasswordValidator, baseStringValidator } from '../base';
import { t } from 'i18next';

export const loginValidationSchema = yup.object({
  username: baseStringValidator({
    required: true,
    label: t('sign_in.username'),
    minLength: 6,
  }),
  password: basePasswordValidator({
    required: true,
    label: t('sign_in.password'),
    minLength: 6,
  }),
});
