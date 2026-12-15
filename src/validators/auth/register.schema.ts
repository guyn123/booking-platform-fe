import * as yup from 'yup';
import { t } from 'i18next';
import {
  baseDateValidator,
  basePasswordValidator,
  baseStringValidator,
} from '../base';

export const registerValidationSchema = yup.object({
  email: baseStringValidator({
    isEmail: true,
    required: true,
    label: t('sign_up.email'),
  }),
  username: baseStringValidator({
    required: true,
    label: t('sign_up.username'),
    minLength: 6,
  }),
  password: basePasswordValidator({
    required: true,
    label: t('sign_up.password'),
    minLength: 8,
    strong: true,
  }),
  confirmPass: basePasswordValidator({
    required: true,
    label: t('sign_up.reacte_confirmPass'),
    minLength: 8,
    strong: true,
    matchedField: 'password',
  }),
  dob: baseDateValidator({
    required: true,
    label: t('sign_up.date_of_birth'),
  }),
});
