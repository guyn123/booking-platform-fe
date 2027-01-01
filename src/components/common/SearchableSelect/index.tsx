'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { normalizeVietnameseSearch } from '@/lib/vnAdminUnits';

export interface SearchableSelectOption {
  value: string;
  label: string;
  keywords?: string;
}

export interface SearchableSelectProps {
  id: string;
  value: string;
  options: SearchableSelectOption[];
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  loading?: boolean;
  hasError?: boolean;
  ariaDescribedBy?: string;
}

export function SearchableSelect({
  id,
  value,
  options,
  onChange,
  placeholder,
  searchPlaceholder = 'Gõ để tìm nhanh (không cần dấu)...',
  emptyText = 'Không tìm thấy kết quả phù hợp',
  disabled = false,
  loading = false,
  hasError = false,
  ariaDescribedBy,
}: SearchableSelectProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const listboxId = `${id}-listbox`;

  const selectedOption = useMemo(
    () => options.find(opt => opt.value === value),
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const normalizedQuery = normalizeVietnameseSearch(query);
    if (!normalizedQuery) {
      return options;
    }
    return options.filter(opt => {
      const target = normalizeVietnameseSearch(
        opt.keywords ? `${opt.label} ${opt.keywords}` : opt.label,
      );
      return target.includes(normalizedQuery);
    });
  }, [options, query]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setHighlightedIndex(0);
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [isOpen]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen || !listRef.current) {
      return;
    }
    const activeItem = listRef.current.children[highlightedIndex] as
      | HTMLElement
      | undefined;
    activeItem?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, isOpen]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setQuery('');
  };

  const handleClear = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    if (disabled || loading) {
      return;
    }
    onChange('');
    setQuery('');
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled || loading) {
      return;
    }
    if (event.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
      return;
    }
    if (!isOpen) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex(prev =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length,
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex(prev =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length,
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = filteredOptions[highlightedIndex];
      if (chosen) {
        handleSelect(chosen.value);
      }
    }
  };

  const displayLabel = selectedOption?.label ?? (value.trim() || '');
  const isDisabled = disabled || loading;

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-invalid={hasError}
        aria-describedby={ariaDescribedBy}
        disabled={isDisabled}
        onClick={() => {
          if (!isDisabled) {
            setIsOpen(prev => !prev);
          }
        }}
        className={`w-full h-[44px] rounded-xl pl-3.5 pr-9 border text-left text-[14px] transition-all flex items-center justify-between gap-2 focus:outline-none focus:ring-4 ${
          isDisabled
            ? 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed'
            : hasError
              ? 'border-[#DC2626] bg-white text-[#0F172A] focus:border-[#DC2626] focus:ring-[#DC2626]/15 cursor-pointer'
              : isOpen
                ? 'border-[#329DD2] bg-white text-[#0F172A] ring-4 ring-[#329DD2]/15 cursor-pointer'
                : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#94A3B8] focus:border-[#329DD2] focus:ring-[#329DD2]/15 cursor-pointer'
        }`}
      >
        <span
          className={`truncate ${
            displayLabel ? 'text-[#0F172A] font-medium' : 'text-[#94A3B8]'
          }`}
        >
          {loading ? 'Đang tải danh mục...' : displayLabel || placeholder}
        </span>

        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {displayLabel && !isDisabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Xóa lựa chọn"
              onClick={handleClear}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#475569] transition-colors"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 4L12 12M12 4L4 12"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          )}
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className={`text-[#64748B] transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            <path
              d="M4 6L8 10L12 6"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      {isOpen && !isDisabled && (
        <div className="absolute z-40 mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white shadow-xl shadow-[#0F172A]/10 overflow-hidden">
          <div className="p-2 border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="relative">
              <svg
                width="15"
                height="15"
                viewBox="0 0 20 20"
                fill="none"
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              >
                <circle
                  cx="9"
                  cy="9"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M13.5 13.5L17.5 17.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full h-[36px] rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-3 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#329DD2] focus:outline-none"
              />
            </div>
          </div>

          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            className="max-h-[240px] overflow-y-auto py-1"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3.5 py-6 text-center text-[13px] text-[#64748B]">
                {emptyText}
              </li>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = option.value === value;
                const isHighlighted = index === highlightedIndex;
                return (
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onMouseDown={event => {
                      event.preventDefault();
                      handleSelect(option.value);
                    }}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2 text-[13.5px] cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#EAF6FC] text-[#1E7EB0] font-semibold'
                        : isHighlighted
                          ? 'bg-[#F1F5F9] text-[#0F172A]'
                          : 'text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="shrink-0 text-[#1E7EB0]"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 8.2L6.5 11.2L12.5 5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
