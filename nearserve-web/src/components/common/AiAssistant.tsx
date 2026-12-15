import React, { useEffect, useRef, useState } from 'react';
import { Bot, LoaderCircle, Send, Sparkles, X } from 'lucide-react';
import { api } from '../../services/api';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const SUGGESTIONS = [
  'My kitchen tap is leaking',
  'The AC is running but not cooling',
  'I need help finding a maths tutor',
];

export const AiAssistant: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hi! Tell me what you need help with at home, and I’ll suggest a NearServe service category.',
    },
  ]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const history = messages.slice(-8);
    setMessages((previous) => [...previous, { role: 'user', content }]);
    setInput('');
    setLoading(true);
    try {
      const result = await api<{ answer: string }>('/ai/assistant', {
        method: 'POST',
        body: JSON.stringify({
          message: content,
          history: history.map(({ role, content: message }) => ({ role, content: message })),
        }),
      });
      setMessages((previous) => [...previous, { role: 'assistant', content: result.answer }]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: error instanceof Error ? error.message : 'Unable to reach the AI assistant. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <section
          aria-label="NearServe AI service assistant"
          className="fixed bottom-24 left-4 z-40 flex h-[min(34rem,calc(100vh-8rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20 sm:left-6"
        >
          <header className="flex items-center justify-between bg-gradient-to-r from-[#3157D5] to-cyan-600 px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold">NearServe AI Assistant</h2>
                <p className="text-xs text-white/80">Find the right local service</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI assistant"
              className="rounded-lg p-2 text-white/90 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <p
                  className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-[#3157D5] text-white'
                      : 'rounded-bl-md border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {message.content}
                </p>
              </div>
            ))}
            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendMessage(suggestion)}
                    className="rounded-full border border-[#3157D5]/20 bg-white px-3 py-1.5 text-left text-xs text-[#3157D5] hover:bg-blue-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Thinking...
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={1200}
              placeholder="Describe what you need..."
              aria-label="Message the AI assistant"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#3157D5] focus:ring-2 focus:ring-[#3157D5]/10"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3157D5] text-white transition-colors hover:bg-[#2545B5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="bg-white px-4 pb-3 text-[10px] text-slate-400">
            AI suggestions are informational. Confirm pricing and availability with providers.
          </p>
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        aria-expanded={open}
        className="fixed bottom-6 left-4 z-40 flex h-14 items-center gap-2 rounded-full bg-[#3157D5] px-4 text-white shadow-lg shadow-[#3157D5]/30 transition-transform hover:scale-105 sm:left-6"
      >
        {open ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
        <span className="text-sm font-semibold">Ask AI</span>
      </button>
    </>
  );
};
