'use client';
import { Button } from 'antd';
import clsx from 'clsx';
import { ReactElement } from 'react';

interface ButtonProps {
  className?: string;
  children?: string | ReactElement | ReactElement[];
  disabled?: boolean;
  loading?: boolean;
  // suffixIcon?: ReactNode;
  // prefixIcon?: ReactNode;
  onClick?: () => void;
}

export default function BaseButton({
  className,
  children,
  disabled,
  loading,
  onClick,
}: ButtonProps) {
  return (
    <Button
      className={clsx('!bg-blue-600 !text-white', className)}
      disabled={disabled}
      loading={loading}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
