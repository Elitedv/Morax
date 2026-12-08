'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { ChatGptLogo, ClaudeLogo, GrokLogo } from '@/Shared/AiLogos';
import { buildDocPrompt, type DocMetadata } from '../docsMeta';

interface OpenInAiDropdownProps {
  meta: DocMetadata;
  slug?: string;
}

interface AiOption {
  id: 'chatgpt' | 'claude' | 'grok';
  name: string;
  icon: React.ReactNode;
  getUrl: (prompt: string) => string;
}

const CHATGPT_OPTION: AiOption = {
  id: 'chatgpt',
  name: 'ChatGPT',
  icon: <ChatGptLogo className="w-3.5 h-3.5 shrink-0 text-emerald-400" />,
  getUrl: (prompt) => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
};

const DROPDOWN_OPTIONS: AiOption[] = [
  {
    id: 'claude',
    name: 'Claude',
    icon: <ClaudeLogo className="w-3.5 h-3.5 shrink-0 text-amber-500" />,
    getUrl: (prompt) => `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
  },
  {
    id: 'grok',
    name: 'Grok',
    icon: <GrokLogo className="w-3.5 h-3.5 shrink-0 text-zinc-200" />,
    getUrl: (prompt) =>
      `https://x.com/i/grok?text=${encodeURIComponent(prompt)}`,
  },
];

/**
 * Combined split button: primary side opens ChatGPT directly; chevron toggles Claude & Grok menu.
 */
export const OpenInAiDropdown = ({ meta, slug }: OpenInAiDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCopied, setActiveCopied] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleOpenAi = async (option: AiOption) => {
    const prompt = buildDocPrompt({ slug, meta, variant: 'chat' });

    try {
      await navigator.clipboard.writeText(prompt);
      setActiveCopied(option.id);
      setTimeout(() => setActiveCopied(null), 1500);
    } catch {
      // ignore clipboard error
    }

    window.open(option.getUrl(prompt), '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Combined Split Trigger */}
      <div className="inline-flex items-stretch border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 transition-colors rounded-none select-none">
        <button
          type="button"
          onClick={() => handleOpenAi(CHATGPT_OPTION)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer rounded-none"
        >
          {CHATGPT_OPTION.icon}
          <span>Open in ChatGPT</span>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-haspopup="true"
          aria-expanded={isOpen}
          aria-label="Open in other AI assistants"
          className="flex items-center justify-center px-2 py-1.5 border-l border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer rounded-none"
        >
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-white' : ''
            }`}
          />
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-36 rounded-none bg-[#0c0c0c] border border-zinc-800 shadow-2xl shadow-black/80 p-1 z-50 animate-in fade-in zoom-in-95 duration-100 font-mono">
          <div className="px-2 py-1 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
            Open in AI
          </div>
          {DROPDOWN_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => handleOpenAi(option)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white hover:bg-zinc-900/80 rounded-none transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                {option.icon}
                <span className="font-medium">{option.name}</span>
              </div>
              {activeCopied === option.id ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : null}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default OpenInAiDropdown;
