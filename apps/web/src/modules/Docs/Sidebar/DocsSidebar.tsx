/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useSyncExternalStore,
} from 'react';
import { ChevronDown, PlayCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DOCS_NAV_CONFIG } from './docsNavConfig';
import DocsSidebarSearch from './DocsSidebarSearch';
import DocsSidebarItem from './DocsSidebarItem';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Highlight } from '@animate-ui/react/primitives/effects/highlight';
import { spring } from '@animate-ui/react/utils/motion';

interface DocsSidebarProps {
  currentSectionId?: string;
  onItemSelect?: (id: string) => void;
  className?: string;
}

const HOVER_MEDIA_QUERY = '(hover: hover) and (pointer: fine)';

const subscribeCanHover = (onChange: () => void) => {
  const mql = window.matchMedia(HOVER_MEDIA_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
};

const getCanHoverSnapshot = () => window.matchMedia(HOVER_MEDIA_QUERY).matches;

const SIDEBAR_STORAGE_KEY = 'morax_docs_sidebar_collapsed_v6';

// Default state: Get Started and Applications are OPEN (false = not collapsed), all others COLLAPSED (true)
const DEFAULT_COLLAPSED_STATE: Record<string, boolean> = {
  'Get Started': false,
  Applications: false,
  Packages: true,
  'Workflow & DevOps': true,
  'AI Agents': true,
};

// In-memory state persistent across client-side page transitions
let memoryCollapsedState: Record<string, boolean> = {
  ...DEFAULT_COLLAPSED_STATE,
};

export const DocsSidebar = ({
  currentSectionId = 'installation',
  onItemSelect,
  className,
}: DocsSidebarProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canHover = useSyncExternalStore(
    subscribeCanHover,
    getCanHoverSnapshot,
    () => false,
  );

  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = sessionStorage.getItem(SIDEBAR_STORAGE_KEY);
        if (saved) {
          return { ...DEFAULT_COLLAPSED_STATE, ...JSON.parse(saved) };
        }
      } catch {
        // ignore
      }
    }
    return memoryCollapsedState;
  });

  // Auto-expand parent section if the currentSectionId is inside it
  useEffect(() => {
    const parentSection = DOCS_NAV_CONFIG.find((section) =>
      section.items.some(
        (item) =>
          item.id === currentSectionId ||
          item.children?.some((child) => child.id === currentSectionId),
      ),
    );
    if (parentSection) {
      setCollapsedSections((prev) => {
        if (prev[parentSection.title]) {
          const next = { ...prev, [parentSection.title]: false };
          memoryCollapsedState = next;
          return next;
        }
        return prev;
      });
    }
  }, [currentSectionId]);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const handleItemHighlightEnter = useCallback((id: string) => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredId(id);
  }, []);

  const handleItemHighlightLeave = useCallback(() => {
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    // Short grace window prevents null-flicker when crossing item or section gaps
    leaveTimerRef.current = setTimeout(() => {
      setHoveredId(null);
      leaveTimerRef.current = null;
    }, 110);
  }, []);

  const handleContainerLeave = useCallback(() => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredId(null);
  }, []);

  const toggleSection = (sectionTitle: string) => {
    setCollapsedSections((prev) => {
      const next = {
        ...prev,
        [sectionTitle]: !prev[sectionTitle],
      };
      memoryCollapsedState = next;
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const filteredSections = DOCS_NAV_CONFIG.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      const matchParent = item.title.toLowerCase().includes(q);
      const matchChild = item.children?.some((child) =>
        child.title.toLowerCase().includes(q),
      );
      return matchParent || matchChild;
    }),
  })).filter((section) => section.items.length > 0);

  return (
    <aside
      className={cn(
        'w-64 xl:w-72 border-r border-zinc-900 bg-black flex flex-col select-none h-full',
        className,
      )}
    >
      <ScrollArea className="h-full w-full">
        {/* Search & Navigation List */}
        <div className="p-4 flex flex-col gap-5">
          {/* Search Input with ⌘K */}
          <DocsSidebarSearch value={searchQuery} onChange={setSearchQuery} />

          {/* Section Groups wrapped in controlled single-surface Animate UI Highlight */}
          <Highlight
            mode="parent"
            controlledItems
            hover={false}
            click={false}
            value={hoveredId}
            exitDelay={0}
            transition={spring.highlight}
            className="bg-zinc-900/90 border-l-2 border-orange-500"
          >
            <div
              onMouseLeave={canHover ? handleContainerLeave : undefined}
              className="flex flex-col gap-6"
            >
              {filteredSections.map((section) => {
                // When searching, expand matching sections; otherwise use collapsed state
                const isCollapsed =
                  searchQuery.trim().length > 0
                    ? false
                    : (collapsedSections[section.title] ??
                      DEFAULT_COLLAPSED_STATE[section.title] ??
                      false);

                return (
                  <div key={section.title} className="flex flex-col">
                    {/* Collapsible Section Header */}
                    <button
                      type="button"
                      onClick={() => toggleSection(section.title)}
                      className="flex items-center justify-between py-1.5 text-xs font-semibold text-white [@media(hover:hover)_and_(pointer:fine)]:hover:text-zinc-200 transition-colors duration-200 cursor-pointer group select-none"
                    >
                      <div className="flex items-center gap-2">
                        <PlayCircle className="w-4 h-4 text-white fill-white/10 shrink-0" />
                        <span className="font-sans font-semibold text-[13.5px] tracking-tight">
                          {section.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 text-zinc-500 transition-[transform,color] duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-zinc-300',
                          isCollapsed && '-rotate-90',
                        )}
                      />
                    </button>

                    {/* Items in Section */}
                    {!isCollapsed && (
                      <div className="flex flex-col mt-2">
                        {section.items.map((item) => (
                          <DocsSidebarItem
                            key={item.id}
                            item={item}
                            isActive={currentSectionId === item.id}
                            currentSectionId={currentSectionId}
                            onSelect={() => onItemSelect?.(item.id)}
                            canHover={canHover}
                            onHighlightEnter={handleItemHighlightEnter}
                            onHighlightLeave={handleItemHighlightLeave}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Highlight>
        </div>
      </ScrollArea>
    </aside>
  );
};

export default DocsSidebar;
