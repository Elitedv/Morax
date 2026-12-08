'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { RailToc, type RailTocItem } from '@/components/tableofcontent';

export type TocItem = RailTocItem;

interface DocsTableOfContentsProps {
  items: TocItem[];
  className?: string;
}

const TOC_THEME_VARS = {
  '--foreground': '#fafafa',
  '--background': '#000000',
  '--rail': '#f97316',
} as React.CSSProperties;

/**
 * Sticky right-hand docs table of contents powered by the animated RailToc primitive.
 */
export const DocsTableOfContents = ({
  items,
  className,
}: DocsTableOfContentsProps) => {
  if (!items || items.length === 0) return null;

  const railKey = items.map((item) => item.id).join('|');

  return (
    <aside
      className={cn(
        'w-64 shrink-0 p-6 select-none sticky top-14 self-start hidden xl:block',
        className,
      )}
    >
      <RailToc
        key={railKey}
        items={items}
        offset={84}
        className="w-full text-xs font-mono [&_button]:cursor-pointer"
        style={TOC_THEME_VARS}
      />
    </aside>
  );
};

export default DocsTableOfContents;
