/* eslint-disable @next/next/no-img-element */
import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface NavbarBrandProps {
  href?: string;
  children?: React.ReactNode;
  className?: string;
}

export const NavbarBrand = ({
  href = '/',
  children = 'MORAX.',
  className,
}: NavbarBrandProps) => {
  return (
    <Link
      href={href}
      className={cn('flex items-center gap-2.5 group', className)}
    >
      {/* Morax Favicon Logo */}
      <div className="size-6 rounded flex items-center justify-center bg-zinc-900 border border-zinc-800 transition-colors">
        <img
          src="/favicon/favicon.svg"
          alt="Morax"
          className="w-4 h-4 object-contain"
        />
      </div>
      <span className="font-mono font-bold tracking-wider text-sm text-white group-hover:text-orange-500 transition-colors">
        {children}
      </span>
    </Link>
  );
};

export default NavbarBrand;
