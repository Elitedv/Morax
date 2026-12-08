/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { HighlightItem } from '@animate-ui/react/primitives/effects/highlight';
import { cn } from '@/lib/utils';
import {
  BookOpen,
  Columns2,
  Download,
  SlidersHorizontal,
  Globe,
  Layers,
  Server,
  Palette,
  Database,
  ShieldCheck,
  KeyRound,
  Bot,
  Terminal,
  CircleFadingArrowUp,
  Container,
  ChevronDown,
} from 'lucide-react';
import { DocsNavItem } from './docsNavConfig';

interface DocsSidebarItemProps {
  item: DocsNavItem;
  isActive: boolean;
  currentSectionId?: string;
  onSelect?: () => void;
  isNested?: boolean;
  canHover?: boolean;
  onHighlightEnter?: (id: string) => void;
  onHighlightLeave?: () => void;
}

const renderIcon = (type?: string) => {
  const iconProps = { className: 'w-4 h-4 shrink-0' };
  switch (type) {
    case 'book':
      return <BookOpen {...iconProps} />;
    case 'comparison':
      return <Columns2 {...iconProps} />;
    case 'download':
      return <Download {...iconProps} />;
    case 'sliders':
      return <SlidersHorizontal {...iconProps} />;
    case 'globe':
      return <Globe {...iconProps} />;
    case 'layers':
      return <Layers {...iconProps} />;
    case 'server':
      return <Server {...iconProps} />;
    case 'palette':
      return <Palette {...iconProps} />;
    case 'database':
      return <Database {...iconProps} />;
    case 'shield':
      return <ShieldCheck {...iconProps} />;
    case 'key':
      return <KeyRound {...iconProps} />;
    case 'bot':
      return <Bot {...iconProps} />;
    case 'terminal':
      return <Terminal {...iconProps} />;
    case 'circle-fading-arrow-up':
      return <CircleFadingArrowUp {...iconProps} />;
    case 'container':
      return <Container {...iconProps} />;
    default:
      return <BookOpen {...iconProps} />;
  }
};

export const DocsSidebarItem = ({
  item,
  isActive,
  currentSectionId,
  onSelect,
  isNested = false,
  canHover = false,
  onHighlightEnter,
  onHighlightLeave,
}: DocsSidebarItemProps) => {
  const hasChildren = Boolean(item.children && item.children.length > 0);
  const hasActiveChild = Boolean(
    item.children?.some(
      (child) =>
        child.id === currentSectionId ||
        child.children?.some((sub) => sub.id === currentSectionId),
    ),
  );

  const [isOpen, setIsOpen] = useState(hasActiveChild || false);
  const focusedByKeyboardRef = useRef(false);

  useEffect(() => {
    if (hasActiveChild) {
      setIsOpen(true);
    }
  }, [hasActiveChild]);

  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    if (e.currentTarget.matches(':focus-visible')) {
      focusedByKeyboardRef.current = true;
      onHighlightEnter?.(item.id);
    }
  };

  const handleBlur = () => {
    if (focusedByKeyboardRef.current) {
      focusedByKeyboardRef.current = false;
      onHighlightLeave?.();
    }
  };

  const pointerHandlers = canHover
    ? {
        onMouseEnter: () => onHighlightEnter?.(item.id),
        onMouseLeave: () => onHighlightLeave?.(),
      }
    : {};

  if (hasChildren) {
    return (
      <div className="flex flex-col">
        <HighlightItem
          value={item.id}
          className={hasActiveChild ? 'bg-[#151515]' : undefined}
        >
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...pointerHandlers}
            className={cn(
              'group flex items-center justify-between px-3 py-2 text-[13px] font-sans transition-colors duration-200 select-none rounded-none cursor-pointer w-full text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-orange-500/70',
              hasActiveChild
                ? 'text-white font-medium'
                : 'text-zinc-400 data-[active=true]:text-white [@media(hover:hover)_and_(pointer:fine)]:hover:text-zinc-100',
            )}
          >
            <div className="flex items-center gap-3 truncate min-w-0">
              <span
                className={cn(
                  'transition-colors duration-200',
                  hasActiveChild
                    ? 'text-orange-400'
                    : 'text-zinc-500 group-data-[active=true]:text-orange-400 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-zinc-200',
                )}
              >
                {renderIcon(item.icon)}
              </span>
              <span className="truncate">{item.title}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 ml-2">
              {item.badge && (
                <span className="text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 bg-orange-500 text-white tracking-wider">
                  {item.badge}
                </span>
              )}
              <ChevronDown
                className={cn(
                  'w-3.5 h-3.5 text-zinc-500 transition-[transform,color] duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-zinc-300',
                  !isOpen && '-rotate-90',
                )}
              />
            </div>
          </button>
        </HighlightItem>

        {isOpen && item.children && (
          <div className="ml-5 pl-2.5 border-l border-zinc-800/80 flex flex-col my-1">
            {item.children.map((child) => (
              <DocsSidebarItem
                key={child.id}
                item={child}
                isActive={currentSectionId === child.id}
                currentSectionId={currentSectionId}
                onSelect={onSelect}
                isNested
                canHover={canHover}
                onHighlightEnter={onHighlightEnter}
                onHighlightLeave={onHighlightLeave}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const href = item.href || '#';

  return (
    <HighlightItem
      value={item.id}
      className={isActive ? 'bg-[#151515]' : undefined}
    >
      <Link
        href={href}
        onClick={onSelect}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...pointerHandlers}
        className={cn(
          'group flex items-center gap-3 font-sans transition-colors duration-200 select-none rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-orange-500/70',
          isNested ? 'px-2.5 py-1.5 text-[12.5px]' : 'px-3 py-2 text-[13px]',
          isActive
            ? 'text-white font-medium'
            : 'text-zinc-400 data-[active=true]:text-white [@media(hover:hover)_and_(pointer:fine)]:hover:text-zinc-100',
        )}
      >
        <span
          className={cn(
            'transition-colors duration-200',
            isActive
              ? 'text-orange-500'
              : 'text-zinc-500 group-data-[active=true]:text-orange-500 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-zinc-200',
          )}
        >
          {renderIcon(item.icon)}
        </span>
        <span className="truncate">{item.title}</span>
        {item.badge && (
          <span className="ml-auto text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 bg-orange-500 text-white tracking-wider shrink-0">
            {item.badge}
          </span>
        )}
      </Link>
    </HighlightItem>
  );
};

export default DocsSidebarItem;
