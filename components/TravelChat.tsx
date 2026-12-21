'use client'

import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Loader2, Sparkles } from 'lucide-react';
import { getTravelAdvice } from '@/app/actions/gemini';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const INITIAL_PROMPTS = [
  'Plan a Goa & Konkan tour',
  'Dubai packages & UAE visa help',
  'Book PedneCar Goa airport taxi',
  'Resorts & Konkan Swad dining',
  'Office Google location & contacts',
] as const;

export default function TravelChat() {
  const tr = useTranslate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Namaste! I'm **Aura**, the KonkanArabia AI Concierge. Ask me about **Holidays & Dubai**, **PedneCar Goa Taxis**, **Resorts**, **Konkan Swad Dining**, **UAE Visas**, or our **Google office locations**.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendMessageText = async (rawText: string) => {
    const userMessage = rawText.trim();
    if (!userMessage || isLoading) return;

    const priorHistory = messages.slice(-6);
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await getTravelAdvice(userMessage, priorHistory);
      const reply = response.text?.trim();
      if (reply) {
        setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              "I'm having trouble connecting right now. Please try again or reach our desk directly at **+91-9370528517**.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Something went wrong. You can submit an enquiry directly via [Contact Us](/contact) or call **+91-9370528517**.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendMessageText(input);
  };

  return (
    <div className={`fixed bottom-3 right-3 sm:bottom-5 sm:right-5 ${isOpen ? 'z-[60]' : 'z-40'} flex flex-col items-end`}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-[calc(100vw-1.5rem)] max-w-[390px] sm:w-[390px] h-[500px] sm:h-[550px] max-h-[min(75dvh,calc(100dvh-6.5rem))] sm:max-h-[min(80dvh,calc(100dvh-7rem))] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">Aura</h3>
                  <p className="text-xs text-blue-100 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    <TranslatedText text="AI Concierge" />
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                aria-label={tr('Close Chat')}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50"
            >
              {messages.map((m, i) => (
                <div 
                  key={i} 
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-[85%] p-3 rounded-2xl shadow-sm text-sm leading-relaxed ${
                      m.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                    }`}
                  >
                    <ReactMarkdown
                      components={{
                        p: ({ node: _node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                        strong: ({ node: _node, ...props }) => <strong className="font-semibold" {...props} />,
                        ul: ({ node: _node, ...props }) => <ul className="list-disc ml-4 mb-2" {...props} />,
                        ol: ({ node: _node, ...props }) => <ol className="list-decimal ml-4 mb-2" {...props} />,
                        li: ({ node: _node, ...props }) => <li className="mb-1" {...props} />,
                        a: ({ node: _node, href = '', ...props }) => {
                          const isExternal = href.startsWith('http');
                          return (
                            <a
                              href={href}
                              target={isExternal ? '_blank' : undefined}
                              rel={isExternal ? 'noopener noreferrer' : undefined}
                              className="text-[#0066a1] underline font-semibold hover:text-[#D9411A]"
                              {...props}
                            />
                          );
                        },
                      }}
                    >
                      {m.content}
                    </ReactMarkdown>
                  </div>
                </div>
              ))}
              {messages.length === 1 && !isLoading && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <TranslatedText text="Quick Topics" />
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {INITIAL_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessageText(prompt)}
                        className="text-left text-xs font-medium bg-white hover:bg-[#004e7c] text-[#004e7c] hover:text-white border border-slate-200 hover:border-[#004e7c] rounded-full px-3 py-1.5 transition-colors shadow-2xs"
                      >
                        <TranslatedText text={prompt} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                    <span className="text-xs text-gray-500 font-medium"><TranslatedText text="Aura is thinking..." /></span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex items-center gap-2">
              <input
                id="aura-chat-input"
                name="query"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={tr('Ask Aura anything...')}
                aria-label={tr('Ask Aura AI Concierge')}
                className="flex-1 min-w-0 bg-gray-100 border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
              <button
                type="submit"
                aria-label={tr('Send message')}
                disabled={!input.trim() || isLoading}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-xl transition-all shadow-md active:scale-95 shrink-0"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all group relative"
        aria-label={tr('Toggle AI Concierge')}
      >
        <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-emerald-400 rounded-full border-2 border-white"></div>
        {isOpen ? <X className="w-6 h-6 sm:w-7 sm:h-7" /> : <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 group-hover:rotate-12 transition-transform" />}
      </button>
    </div>
  );
}
