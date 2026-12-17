import { useState } from 'react';
import { ArrowRight, BookOpen, HelpCircle, Palette, Sparkles } from 'lucide-react';
import type { AppTab } from './TopNav';

interface HomeSectionProps {
  onSelectTab: (tab: AppTab) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_viraj_studio_1797487115072.jpg';

const FEATURE_TILES: {
  tab: AppTab;
  title: string;
  subtitle: string;
  accentClass: string;
  icon: typeof BookOpen;
}[] = [
  {
    tab: 'study',
    title: 'पढ़ाई (सभी विषय)',
    subtitle: 'पहाड़ा जनरेटर, आसान कैलकुलेटर और 6 विषयों के मुख्य नोट्स',
    accentClass: 'text-indigo-700 bg-indigo-50',
    icon: BookOpen,
  },
  {
    tab: 'quiz',
    title: 'प्रश्नोत्तरी',
    subtitle: 'बदल-बदल कर आने वाले बहुविकल्पीय प्रश्न, तुरंत उत्तर व स्कोर',
    accentClass: 'text-emerald-700 bg-emerald-50',
    icon: HelpCircle,
  },
  {
    tab: 'art',
    title: 'रंगोली व ड्राइंग',
    subtitle: '4x से 12x सममिति, पारदर्शिता, बैकग्राउंड रंग, Undo/Redo और PNG एक्सपोर्ट',
    accentClass: 'text-rose-700 bg-rose-50',
    icon: Palette,
  },
  {
    tab: 'ai',
    title: 'AI सहायक',
    subtitle: 'गणित, विज्ञान व कला के सवालों के लिए Google Gemini शिक्षक',
    accentClass: 'text-amber-700 bg-amber-50',
    icon: Sparkles,
  },
];

export function HomeSection({ onSelectTab }: HomeSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div className="space-y-4">
              <p className="text-xs font-medium text-slate-500">
                निर्माता: विराज कुमार · पढ़ाई · प्रश्नोत्तरी · रंगोली व ड्राइंग · AI सहायक
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                विराज ज्ञान और कला ऐप
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-600">
                नमस्ते! आपका स्वागत है। यह ऐप <strong className="font-semibold text-slate-900">विराज कुमार</strong> द्वारा बनाया गया है। यहाँ आप गणित व सभी विषयों की पढ़ाई, बदल-बदल कर आने वाली प्रश्नोत्तरी, सुंदर रंगोली/ड्राइंग और Google Gemini AI से सवाल पूछ सकते हैं।
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onSelectTab('study')}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <span>पढ़ाई शुरू करें</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('art')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <span>रंगोली स्टूडियो खोलें</span>
              </button>
            </div>
          </div>

          <div className="relative min-h-[240px] border-t border-slate-200 bg-slate-100 lg:col-span-6 lg:border-t-0 lg:border-l">
            {!imgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="विराज ज्ञान और कला स्टूडियो — गणित ज्यामिति उपकरण, नोटबुक और रंगोली मंडला चित्रण"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-8 text-center">
                <Palette className="mb-3 h-12 w-12 text-indigo-600" aria-hidden="true" />
                <p className="text-base font-semibold text-slate-800">ज्ञान और रचनात्मक कला मंच</p>
                <p className="mt-1 text-sm text-slate-500">पढ़ाई, क्विज़, रंगोली और AI मार्गदर्शन</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="home-modules-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="home-modules-heading" className="text-xl font-bold text-slate-900">
            मुख्य अनुभाग चुनें
          </h2>
          <span className="text-xs font-medium text-slate-500">4 इंटरैक्टिव टूल्स</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.tab}
                type="button"
                onClick={() => onSelectTab(tile.tab)}
                className="group flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <div className="space-y-3">
                  <div className={`inline-flex rounded-lg p-2.5 ${tile.accentClass}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700">
                    {tile.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">{tile.subtitle}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                  <span>खोलें</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
