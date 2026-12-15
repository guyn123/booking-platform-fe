import { DatePicker } from 'antd';
import { useController, useFormContext } from 'react-hook-form';
import ErrorMessage from '../ErrorMessage';
import dayjs from 'dayjs';

interface FormDatePickerProps {
  name: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  suffix?: React.ReactNode;
  prefix?: React.ReactNode;
}

export default function FormDatePicker({
  name,
  label,
  required,
  placeholder,
  disabled,
  className,
  suffix,
  prefix,
}: FormDatePickerProps) {
  const { control } = useFormContext();

  const { field, formState } = useController({
    control: control,
    name: name,
  });

  return (
    <div className={className}>
      <div className="text-sm text-black">
        {label}
        {required && <span className="text-red-500">*</span>}
      </div>
      <DatePicker
        value={dayjs(field.value)}
        onChange={field.onChange}
        disabled={disabled}
        placeholder={placeholder}
        suffixIcon={suffix}
        prefix={prefix}
      />
      <ErrorMessage message={formState.errors[name]?.message?.toString()} />
    </div>
  );
}
