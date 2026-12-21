import Image from 'next/image';
import logo from '../../logo.svg';

export function BrandLogo({ className }: { className: string }) {
  return (
    <Image src={logo} alt="Baitul Qur’an Indonesia" width={120} height={60}
      unoptimized className={`block h-auto ${className}`} />
  );
}
