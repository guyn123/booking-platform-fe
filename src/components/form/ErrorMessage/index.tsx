import clsx from 'clsx';

interface ErrorMessageProps {
  message?: string;
}

export default function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className={clsx(message ? 'text-red-500' : 'hidden')}>{message}</div>
  );
}
