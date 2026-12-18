import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles, ArrowUpRight } from 'lucide-react';
import { askLikahStudioAssistant } from '../lib/aiDesignService';

interface MessageItem {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

interface AIStudioAssistantProps {
  onOpenInquiry: () => void;
  onJumpToDiscovery: () => void;
}

const SUGGESTED_QUESTIONS = [
  'What services does LIKAH offer?',
  'How does the 7-stage design process work?',
  'Do you offer interactive 3D walkthroughs?',
  'Where is LIKAH Design Studio located?',
];

export const AIStudioAssistant: React.FC<AIStudioAssistantProps> = ({
  onOpenInquiry,
  onJumpToDiscovery,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to LIKAH Design Studio. Ask me about our six architectural & interior disciplines, our 7-stage design-build process, completed Kerala projects, or private 3D client presentations.',
    },
  ]);

  const sendQuestion = async (text: string) => {
    const clean = text.trim();
    if (!clean || thinking) return;

    const userMsg: MessageItem = { id: `u-${Date.now()}`, role: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    try {
      const reply = await askLikahStudioAssistant(clean);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: reply },
      ]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <>
      {/* Discreet Architectural Studio Guide Trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open LIKAH Studio AI Assistant"
        className="cursor-pointer fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 bg-[#141311] text-[#FAF8F4] border border-[#B59168]/50 px-4 py-3 text-xs uppercase tracking-[0.16em] shadow-xl hover:bg-[#9E7B56] hover:border-[#9E7B56] transition-colors"
      >
        <MessageSquare className="w-4 h-4 text-[#B59168]" />
        <span className="hidden sm:inline">Studio Assistant</span>
      </button>

      {/* Slide-Over Architectural Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[115] bg-[#141311]/55 flex justify-end"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md h-full bg-[#141311] text-[#FAF8F4] border-l border-[#FAF8F4]/12 flex flex-col"
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-[#FAF8F4]/12 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#B59168]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>LIKAH Studio Concierge</span>
                  </div>
                  <p className="font-editorial text-2xl font-light mt-0.5">
                    Design &amp; Studio Guide
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Studio Assistant"
                  className="cursor-pointer p-2 text-[#C7BEB1] hover:text-[#FAF8F4]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Conversation History */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] px-4 py-3 text-xs sm:text-sm leading-relaxed font-light ${
                        m.role === 'user'
                          ? 'bg-[#9E7B56] text-[#FAF8F4]'
                          : 'bg-[#1E1C19] border border-[#FAF8F4]/10 text-[#E7E0D5]'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}

                {thinking && (
                  <div className="text-xs text-[#8B7F71] italic">Preparing response...</div>
                )}

                {/* Quick Verified Prompts */}
                <div className="pt-3 space-y-2">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#8B7F71]">
                    Verified Studio Topics
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendQuestion(q)}
                        className="cursor-pointer text-left text-[11px] border border-[#FAF8F4]/15 px-3 py-1.5 text-[#DDD6CB] hover:border-[#B59168] hover:text-[#FAF8F4] transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Strip + Input */}
              <div className="px-6 py-4 border-t border-[#FAF8F4]/12 space-y-3 bg-[#181614]">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onJumpToDiscovery();
                    }}
                    className="cursor-pointer inline-flex items-center gap-1 text-[#B59168] hover:text-[#FAF8F4]"
                  >
                    <span>Open AI Design Brief</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenInquiry();
                    }}
                    className="cursor-pointer inline-flex items-center gap-1 text-[#DDD6CB] hover:text-[#FAF8F4]"
                  >
                    <span>Book Consultation</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendQuestion(input);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about services, 3D walkthroughs, or process..."
                    className="flex-1 bg-[#141311] border border-[#FAF8F4]/18 px-3.5 py-2.5 text-xs text-[#FAF8F4] placeholder:text-[#8B7F71] focus:outline-none focus:border-[#B59168]"
                  />
                  <button
                    type="submit"
                    disabled={thinking || !input.trim()}
                    aria-label="Send message"
                    className="cursor-pointer bg-[#FAF8F4] text-[#141311] p-2.5 hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
