import { useEffect, useState } from 'react';
import { AiAssistantSection } from './components/AiAssistantSection';
import { HomeSection } from './components/HomeSection';
import { QuizSection } from './components/QuizSection';
import { RangoliStudio } from './components/RangoliStudio';
import { StudySection } from './components/StudySection';
import { TopNav, type AppTab } from './components/TopNav';

const VALID_TABS: AppTab[] = ['home', 'study', 'quiz', 'art', 'ai'];

function getInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('tab') as AppTab | null;
  if (requested && VALID_TABS.includes(requested)) {
    return requested;
  }
  if (params.get('autostart') === '1') {
    return 'study';
  }
  return 'home';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);

  useEffect(() => {
    document.body.dataset.activeTab = activeTab;
  }, [activeTab]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 pb-20 md:pb-0">
      <TopNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'home' && <HomeSection onSelectTab={setActiveTab} />}
        {activeTab === 'study' && <StudySection />}
        {activeTab === 'quiz' && <QuizSection />}
        {activeTab === 'art' && <RangoliStudio />}
        {activeTab === 'ai' && <AiAssistantSection />}
      </main>

      <footer className="hidden border-t border-slate-200 bg-white py-5 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-slate-500">
          <span>विराज ज्ञान और कला ऐप · निर्माता: विराज कुमार</span>
          <span>पढ़ाई · प्रश्नोत्तरी · रंगोली स्टूडियो · AI सहायक</span>
        </div>
      </footer>
    </div>
  );
}
