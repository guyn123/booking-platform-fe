import { Input } from 'antd';
import { useController, useFormContext } from 'react-hook-form';
import ErrorMessage from '../ErrorMessage';

interface FormTextInputProps {
  name: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  suffix?: React.ReactNode;
}

export default function FormTextInput({
  name,
  label,
  required,
  placeholder,
  disabled,
  className,
  suffix,
}: FormTextInputProps) {
  const { control, register } = useFormContext();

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
      <Input
        value={field.value}
        {...register(name)}
        onChange={field.onChange}
        disabled={disabled}
        placeholder={placeholder}
        suffix={suffix}
      />
      <ErrorMessage message={formState.errors[name]?.message?.toString()} />
    </div>
  );
}
