import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  CalendarCheck,
  CheckCheck,
  MessageSquare,
  Search,
  Send,
} from 'lucide-react';
import { MOCK_PROVIDERS } from '../data/mockData';
import { useApp } from '../context/useApp';
import { Avatar } from '../components/common/Avatar';

const QUICK_PROMPTS = [
  'Are you available tomorrow?',
  'Can you share a price estimate?',
  'Do you bring all required tools?',
];

export const ChatPage: React.FC = () => {
  const { providerId } = useParams<{ providerId?: string }>();
  const navigate = useNavigate();
  const { conversations, sendMessage, markConversationRead } = useApp();

  const activeProviderId =
    providerId ?? conversations[0]?.providerId ?? MOCK_PROVIDERS[0].id;
  const [searchConv, setSearchConv] = useState('');
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeProviderId) {
      markConversationRead(activeProviderId);
    }
  }, [activeProviderId, markConversationRead]);

  // Build unified sidebar list: existing conversations + active provider if newly started
  const sidebarProviders = useMemo(() => {
    const convIds = new Set(conversations.map((c) => c.providerId));
    if (activeProviderId && !convIds.has(activeProviderId)) {
      convIds.add(activeProviderId);
    }
    // Also surface a few additional pros so user can easily start new chats
    MOCK_PROVIDERS.slice(0, 6).forEach((p) => convIds.add(p.id));

    return Array.from(convIds)
      .map((id) => {
        const provider = MOCK_PROVIDERS.find((p) => p.id === id);
        const conv = conversations.find((c) => c.providerId === id);
        return provider ? { provider, conv } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .filter(({ provider }) =>
        searchConv.trim()
          ? `${provider.name} ${provider.category}`
              .toLowerCase()
              .includes(searchConv.toLowerCase())
          : true
      );
  }, [conversations, activeProviderId, searchConv]);

  const activeProvider =
    MOCK_PROVIDERS.find((p) => p.id === activeProviderId) ?? MOCK_PROVIDERS[0];
  const activeConversation = conversations.find(
    (c) => c.providerId === activeProvider.id
  );
  const messages = activeConversation?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping]);

  const handleSend = (textToSend?: string) => {
    const content = (textToSend ?? draft).trim();
    if (!content) return;
    sendMessage(activeProvider.id, content);
    if (!textToSend) setDraft('');
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 900);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] py-6 lg:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white border border-slate-200/90 shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[620px] max-h-[760px]">
          {/* Conversation Sidebar */}
          <aside className="md:col-span-4 lg:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col bg-slate-50/50">
            <div className="p-4 border-b border-slate-200/80 bg-white">
              <h1 className="font-display text-lg font-extrabold text-slate-900">
                Messages
              </h1>
              <div className="mt-3 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchConv}
                  onChange={(e) => setSearchConv(e.target.value)}
                  placeholder="Search professionals..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100/80 border border-transparent focus:bg-white focus:border-[#3157D5] text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-60 md:max-h-none">
              {sidebarProviders.map(({ provider, conv }) => {
                const isActive = provider.id === activeProvider.id;
                const lastMsg = conv?.messages[conv.messages.length - 1];
                return (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => navigate(`/messages/${provider.id}`)}
                    className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                      isActive
                        ? 'bg-indigo-50/80 border-l-4 border-l-[#3157D5]'
                        : 'hover:bg-white'
                    }`}
                  >
                    <Avatar
                      src={provider.profileImage}
                      name={provider.name}
                      online={provider.online}
                      className="w-11 h-11 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {provider.name}
                        </p>
                        {lastMsg && (
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {lastMsg.timestamp}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-[#3157D5]">
                        {provider.category}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="text-xs text-slate-500 truncate">
                          {lastMsg
                            ? lastMsg.text
                            : 'Tap to start a conversation'}
                        </p>
                        {conv && conv.unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-cyan-500 text-white text-[10px] font-bold shrink-0">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Chat Window */}
          <section className="md:col-span-8 lg:col-span-8 flex flex-col bg-white">
            {/* Chat Header */}
            <div className="p-4 sm:px-6 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 bg-white">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={activeProvider.profileImage}
                  name={activeProvider.name}
                  online={activeProvider.online}
                  className="w-11 h-11 rounded-xl"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/providers/${activeProvider.id}`}
                      className="font-bold text-slate-900 hover:text-[#3157D5] truncate"
                    >
                      {activeProvider.name}
                    </Link>
                    {activeProvider.verified && (
                      <BadgeCheck className="w-4 h-4 text-cyan-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {activeProvider.category} ·{' '}
                    <span
                      className={
                        activeProvider.online
                          ? 'text-emerald-600 font-medium'
                          : 'text-slate-400'
                      }
                    >
                      {activeProvider.online ? 'Online' : 'Away'}
                    </span>{' '}
                    · {activeProvider.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/providers/${activeProvider.id}`}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                >
                  View Profile
                </Link>
                <Link
                  to={`/book/${activeProvider.id}`}
                  className="px-3.5 py-2 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  Book Now
                </Link>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#F8FAFC]">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#3157D5] flex items-center justify-center mb-3">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <p className="font-bold text-slate-800">
                    Start chatting with {activeProvider.name.split(' ')[0]}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm">
                    Ask about availability, spare parts, or share a brief description of your requirement.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                          isUser
                            ? 'bg-[#3157D5] text-white rounded-br-md'
                            : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-md'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                        <div
                          className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] ${
                            isUser ? 'text-indigo-200' : 'text-slate-400'
                          }`}
                        >
                          <span>{msg.timestamp}</span>
                          {isUser && <CheckCheck className="w-3 h-3" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md bg-white border border-slate-200 px-4 py-2.5 text-xs text-slate-500 shadow-sm">
                    {activeProvider.name.split(' ')[0]} is typing...
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Prompts & Input */}
            <div className="p-4 border-t border-slate-200 bg-white">
              <div className="flex items-center gap-2 overflow-x-auto pb-2.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="px-3 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-[#3157D5] text-xs font-medium whitespace-nowrap transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2.5 mt-1"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeProvider.name.split(' ')[0]}...`}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="px-4 py-2.5 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
