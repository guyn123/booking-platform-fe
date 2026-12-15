import Image from 'next/image';
import { useUserStore } from '@/stores/userStore';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';

interface UserAvatarProps {
  size?: number;
  className?: string;
}

export default function UserAvatar({ size = 32, className }: UserAvatarProps) {
  const { t } = useTranslation();
  const { user } = useUserStore();

  return (
    <Image
      src={user?.avatar || '/img/avatar/avatar.jpg'}
      width={size}
      height={size}
      alt={t('common.avatar')}
      className={clsx(
        'rounded-full border-iron-200-line border-[1px]',
        className,
      )}
    />
  );
}
