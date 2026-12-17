import { BookOpen, HelpCircle, Home, Palette, Sparkles } from 'lucide-react';

export type AppTab = 'home' | 'study' | 'quiz' | 'art' | 'ai';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'होम', icon: Home },
  { id: 'study', label: 'पढ़ाई', icon: BookOpen },
  { id: 'quiz', label: 'क्विज़', icon: HelpCircle },
  { id: 'art', label: 'रंगोली', icon: Palette },
  { id: 'ai', label: 'AI सहायक', icon: Sparkles },
];

export function TopNav({ activeTab, onSelectTab }: TopNavProps) {
  return (
    <>
      <header className="z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm md:sticky md:top-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="shrink-0 whitespace-nowrap text-left text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          >
            विराज ज्ञान और कला
          </button>

          <nav aria-label="मुख्य नेविगेशन" className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 ${
                    isActive
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('ai')}
              className="shrink-0 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:text-sm"
            >
              AI से पूछें
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="मोबाइल नेविगेशन"
        className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-5 border-t border-slate-200 bg-white md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold transition-colors ${
                isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
