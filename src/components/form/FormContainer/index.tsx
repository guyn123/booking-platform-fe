import { yupResolver } from '@hookform/resolvers/yup';
import { ReactElement, useEffect } from 'react';
import {
  DefaultValues,
  FieldValues,
  FormProvider,
  Path,
  useForm,
  UseFormReset,
  UseFormResetField,
  UseFormSetError,
  UseFormSetValue,
} from 'react-hook-form';
import { ObjectSchema } from 'yup';

interface FormChildrenProps<T extends FieldValues> {
  handleSubmit: () => void;
  setError: UseFormSetError<T>;
  setField: UseFormSetValue<T>;
  reset: UseFormReset<T>;
  resetField: UseFormResetField<T>;
}

interface FormContainerProps<T extends FieldValues> {
  defaultValues: DefaultValues<T>;
  resolver?: ObjectSchema<T>;
  defaultFocus?: Path<T>;
  onSubmit: (values: T) => void;
  children: (options: FormChildrenProps<T>) => ReactElement;
}

export default function FormContainer<T extends FieldValues>({
  defaultFocus,
  resolver,
  defaultValues,
  onSubmit,
  children,
}: FormContainerProps<T>) {
  const methods = useForm<T>({
    defaultValues,
    resolver: resolver ? yupResolver(resolver as ObjectSchema<any>) : undefined,
  });

  useEffect(() => {
    if (defaultFocus) {
      methods.setFocus(defaultFocus);
    }
  }, []);

  return (
    <FormProvider {...methods}>
      {typeof children === 'function'
        ? children({
            handleSubmit: methods.handleSubmit(onSubmit),
            setError: methods.setError,
            setField: methods.setValue,
            reset: methods.reset,
            resetField: methods.resetField,
            // setFocus: methods.setFocus,
          })
        : children}
    </FormProvider>
  );
}
