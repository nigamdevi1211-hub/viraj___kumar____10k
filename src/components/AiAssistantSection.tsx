import { useState, type FormEvent } from 'react';
import { Send, Sparkles, Trash2 } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: 'नमस्ते! मैं आपका AI सहायक हूँ। आप मुझसे पढ़ाई, गणित, विज्ञान, हिंदी, अंग्रेजी या रंगोली से जुड़ा कोई भी सवाल पूछ सकते हैं।',
};

const STARTER_PROMPTS = [
  'पाइथागोरस प्रमेय सरल उदाहरण सहित समझाएं',
  'प्रकाश संश्लेषण (Photosynthesis) क्या है?',
  'अंग्रेजी में Present व Past Tense का अंतर बताएं',
  '8-fold रंगोली बनाने के सुंदर आइडिया दें',
];

export function AiAssistantSection() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function sendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForServer = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyForServer,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'model',
            text: data.error || 'AI सहायक से उत्तर प्राप्त करने में त्रुटि हुई।',
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'model',
          text: data.reply!,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: 'सर्वर से संपर्क नहीं हो सका। कृपया अपना नेटवर्क जांचें और पुनः प्रयास करें।',
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendPrompt(input);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI सहायक (Google Gemini)</h1>
          <p className="mt-1 text-sm text-slate-600">
            पढ़ाई, गणित, विज्ञान या कला से जुड़ा कोई भी प्रश्न पूछें।
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMessages([INITIAL_MESSAGE])}
          disabled={messages.length <= 1 || isLoading}
          className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 sm:self-auto"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>चैट साफ़ करें</span>
        </button>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isLoading}
              onClick={() => void sendPrompt(prompt)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div
          data-testid="ai-chat-log"
          role="log"
          aria-live="polite"
          className="h-[260px] space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 sm:h-[360px]"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : msg.isError
                      ? 'border border-rose-200 bg-rose-50 text-rose-900'
                      : 'border border-slate-200 bg-white text-slate-800'
                }`}
              >
                {msg.role === 'model' && !msg.isError && (
                  <span className="mb-1 inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>Gemini शिक्षक</span>
                  </span>
                )}
                <p>{msg.text}</p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-500">
                उत्तर तैयार हो रहा है...
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
          <label htmlFor="aiInput" className="sr-only">
            अपना सवाल लिखें
          </label>
          <input
            id="aiInput"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="यहाँ अपना सवाल लिखें..."
            disabled={isLoading}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>भेजें</span>
          </button>
        </form>
      </section>
    </div>
  );
}
