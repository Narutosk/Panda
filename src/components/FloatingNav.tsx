import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
}

interface FloatingNavProps {
  nickname: string;
  items: NavItem[];
  activeSection: string;
  onNavigate: (id: string) => void;
  onReplayOpening: () => void;
}

export const FloatingNav: React.FC<FloatingNavProps> = ({
  nickname,
  items,
  activeSection,
  onNavigate,
  onReplayOpening,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-3 inset-x-0 z-30 px-4 sm:px-6 pointer-events-none">
      <div className="max-w-5xl mx-auto pointer-events-auto">
        <div className="flex items-center justify-between gap-4 sm:gap-8 px-5 py-2.5 rounded-full bg-[#FFFBF7]/88 backdrop-blur-md border border-[#EBD8D4] shadow-[0_8px_28px_rgba(45,33,41,0.06)]">
          {/* Zone 1: Single-line Brand Title */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home');
            }}
            className="font-display text-lg sm:text-xl font-semibold text-[#2D2129] whitespace-nowrap shrink-0 hover:text-[#96524B] transition-colors"
          >
            For {nickname}
          </a>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav
            aria-label="Birthday sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {items.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#96524B]'
                      : 'text-[#5C4B56] hover:text-[#2D2129]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#B8736A] transition-transform duration-200 origin-center ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Read-Only Public Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReplayOpening}
              className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-[#FBE8EE] hover:bg-[#F4D5DF] text-[#783B35] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8736A]"
            >
              Replay Surprise
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#5C4B56] hover:bg-[#FBE8EE] transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile sections"
            className="mt-2 md:hidden rounded-2xl bg-[#FFFBF7]/96 backdrop-blur-md border border-[#EBD8D4] shadow-lg p-3 flex flex-col gap-1 animate-fade-in-up"
          >
            {items.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FBE8EE] text-[#96524B]'
                      : 'text-[#5C4B56] hover:bg-[#FBE8EE]/50 hover:text-[#2D2129]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
};
