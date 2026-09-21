import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  User,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Cpu
} from 'lucide-react';
import { sendChatMessage } from '../services/api';

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am **FoodWise AI**, your sustainability decision-support assistant.\n\nI can analyze your canteen records, estimate meal demand for tomorrow, explain preparation recommendations, and identify waste patterns.\n\nHow can I assist you today?",
      is_granite: true
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const suggestionChips = [
    "How much food should I prepare today?",
    "Why was food waste high this week?",
    "What was our average waste this week?",
    "Which day has the highest waste?",
    "How much food should we prepare tomorrow?",
    "Give me a weekly food waste summary.",
    "Suggest ways to reduce food waste.",
    "Explain our SDG 12 sustainability alignment."
  ];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const historyPayload = newMessages.map(m => ({ role: m.role, content: m.content }));
      const res = await sendChatMessage(text, historyPayload);
      setMessages([...newMessages, { role: 'assistant', content: res.reply, is_granite: res.is_ai_powered, rag_used: res.rag_used, provider: res.ai_provider }]);
    } catch (err) {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: "Sorry, I encountered an error connecting to the AI decision engine: " + err.message, is_granite: false }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-100 tracking-tight">FoodWise AI Assistant</h1>
              <span className="bg-blue-500/10 text-blue-400 text-xs font-bold px-2.5 py-0.5 rounded border border-blue-500/20 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" />
                <span>AI Decision Engine</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Conversational AI assistant grounded in historical canteen data & sustainability knowledge (RAG).
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full font-medium">
          <ShieldCheck className="w-4 h-4" />
          <span>Responsible AI Active</span>
        </div>
      </div>

      {/* Chat Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col h-[580px] overflow-hidden">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 p-0.5 shrink-0 mt-0.5">
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                    <Bot className="w-4 h-4 text-cyan-400" />
                  </div>
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-emerald-500 text-slate-950 font-medium rounded-tr-none shadow-md shadow-emerald-500/10'
                    : 'bg-slate-950/80 border border-slate-800 text-slate-200 rounded-tl-none space-y-1.5'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1">
                    <span className="text-[10px] font-bold text-blue-400 flex items-center gap-1 uppercase">
                      <Cpu className="w-3 h-3 text-blue-400" />
                      {m.is_granite ? (m.provider === 'gemini' ? 'Google Gemini Analysis' : m.provider === 'granite' ? 'IBM Granite Analysis' : 'AI Analysis') : 'Grounded Backend Answer'}
                    </span>
                    {m.rag_used && (
                      <span className="text-[9px] bg-emerald-500/15 text-emerald-300 font-bold px-1.5 py-0.2 rounded border border-emerald-500/20">
                        RAG Knowledge Retrieval
                      </span>
                    )}
                  </div>
                )}

                <div className="whitespace-pre-line">
                  {m.content}
                </div>
              </div>

              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 items-center text-slate-400 text-xs">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />
              </div>
              <span>Querying canteen database & generating AI response...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {suggestionChips.map((chip, i) => (
            <button
              key={i}
              onClick={() => handleSend(chip)}
              className="text-[11px] bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-cyan-500/40 px-3 py-1 rounded-full whitespace-nowrap transition"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <div className="p-3 bg-slate-950 border-t border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask FoodWise AI anything about food preparation, historical waste, or SDGs..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs px-5 rounded-xl transition flex items-center gap-1.5 disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
