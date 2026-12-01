import React from 'react';
import { MessageSquareHeart, Globe } from 'lucide-react';

export type NavTab = 'map' | 'comparison' | 'stories' | 'lab' | 'news' | 'booking' | 'reviews';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenConsult: () => void;
  comparisonCount?: number;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'map', label: '仿真互动地图' },
  { id: 'comparison', label: '多院横向对比' },
  { id: 'stories', label: '逆龄实证案例' },
  { id: 'lab', label: '表观科普实验室' },
  { id: 'news', label: '长寿前沿资讯' },
  { id: 'booking', label: '五步就医流程' },
  { id: 'reviews', label: '患者实证评价' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenConsult,
  comparisonCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-cyan-600 flex items-center justify-center text-white">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <button
            onClick={() => onSelectTab('map')}
            className="text-left cursor-pointer focus:outline-none"
          >
            <span className="text-lg font-bold tracking-tight text-slate-900 block leading-tight font-sans">
              ChronoGene
            </span>
            <span className="text-[11px] font-medium text-teal-700 tracking-wider uppercase block">
              全球表观遗传与长寿医学图鉴
            </span>
          </button>
        </div>

        {/* Zone 2: Single-line Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 text-xs lg:text-sm font-medium text-slate-600 overflow-x-auto scrollbar-none">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 py-1.5 border-b-2 flex items-center gap-1.5 ${
                  isActive
                    ? 'text-teal-700 font-semibold border-teal-600'
                    : 'text-slate-600 hover:text-slate-900 border-transparent'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'comparison' && comparisonCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-mono font-bold tabular-nums">
                    {comparisonCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenConsult}
            className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquareHeart className="w-4 h-4 text-teal-100" />
            <span>实时咨询顾问</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Navigation Strip */}
      <nav className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-3 overflow-x-auto scrollbar-none bg-slate-50/70 text-xs font-medium">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={`mob-${item.id}`}
              onClick={() => onSelectTab(item.id)}
              className={`cursor-pointer whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md transition-colors ${
                isActive
                  ? 'bg-teal-600 text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
              {item.id === 'comparison' && comparisonCount > 0 ? ` (${comparisonCount})` : ''}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
