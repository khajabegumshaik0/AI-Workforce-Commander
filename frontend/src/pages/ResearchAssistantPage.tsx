import React, { useState, useEffect, useRef } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { LLMChatResponse, LLMStatusResponse } from '../types';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Bot,
  Send,
  Cpu,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  isFallback?: boolean;
  modelUsed?: string;
  verifiedFacts?: string[];
  timestamp: string;
}

export const ResearchAssistantPage: React.FC = () => {
  const { activeDataset, activeAnalysisId } = useDataset();
  const [status, setStatus] = useState<LLMStatusResponse | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.getLLMStatus().then(setStatus).catch(console.error);

    // Initial greeting
    setMessages([
      {
        id: 'msg_0',
        sender: 'assistant',
        text: (
          "Hello! I am your research assistant for the paper replication study: " +
          "'Mapping the Landscape of AI-Driven Human Resource Management: A Social Network Analysis of Research Collaboration'. " +
          "All my responses are grounded strictly in the calculated network metrics and bibliographic data of your active dataset. " +
          "How can I assist your analytical exploration?"
        ),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const q = textToSend || inputQuestion;
    if (!q.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuestion('');
    setIsLoading(true);

    try {
      const res = await api.askAssistant(q, activeAnalysisId || undefined);
      const assistantMsg: ChatMessage = {
        id: `asst_${Date.now()}`,
        sender: 'assistant',
        text: res.answer,
        isFallback: res.is_fallback,
        modelUsed: res.model_used,
        verifiedFacts: res.verified_context_used,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'assistant',
          text: `An error occurred while answering: ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const samplePrompts = [
    "What does betweenness centrality mean in this dataset?",
    "Which authors have the highest degree centrality?",
    "What are the largest collaboration communities?",
    "What does the TOPSIS ranking indicate?",
    "What are the limitations of this analysis?",
    "Summarize the current analysis for a project review.",
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Local Research Assistant</h1>
          <p className="text-xs text-slate-400 mt-1">
            Grounded academic inquiry powered by local open-weight LLMs (Ollama) with deterministic scientific fallback.
          </p>
        </div>

        {status && (
          <div className="flex items-center gap-2">
            <Badge variant={status.is_available ? 'teal' : 'slate'}>
              <Cpu className="w-3 h-3 mr-1" />
              {status.is_available ? `Ollama Active (${status.model_name})` : 'Offline (Rule Engine Active)'}
            </Badge>
          </div>
        )}
      </div>

      {/* AI Status & Scientific Grounding Card */}
      <Card className="p-4 bg-slate-900/60 border-slate-800">
        <div className="flex items-start gap-3 text-xs">
          <ShieldCheck className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-200">Strict Research Grounding & Privacy Guarantee</p>
            <p className="text-slate-400 leading-relaxed">
              No paid external API keys (such as OpenAI or Anthropic) are used. Inquiries are processed strictly locally.
              The model is constrained to cite only measured topological metrics, Louvain community partitions, and TOPSIS rankings
              from your active analysis run.
            </p>
            {!status?.is_available && (
              <p className="text-amber-400/90 text-[11px] pt-1">
                Tip: To activate natural language LLM chat, install Ollama from{' '}
                <a href="https://ollama.com" target="_blank" rel="noreferrer" className="underline text-teal-400">
                  ollama.com
                </a>{' '}
                and run <code className="bg-slate-950 px-1.5 py-0.5 rounded text-teal-300">ollama run llama3.2</code> in your terminal.
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Suggested Prompt Chips */}
      <div>
        <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold block mb-2">
          Recommended Scientific Inquiries:
        </span>
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(p)}
              disabled={isLoading}
              className="text-xs px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 rounded-lg text-slate-300 transition text-left"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread Container */}
      <Card className="flex flex-col h-[520px] p-0 overflow-hidden border-slate-800">
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-2xl rounded-xl p-4 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 shadow-md'
                }`}
              >
                {/* Formatted body */}
                <div className="whitespace-pre-line">{msg.text}</div>

                {/* Verified Grounded Facts Footer */}
                {msg.verifiedFacts && msg.verifiedFacts.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800 text-[10px] text-slate-400">
                    <span className="font-semibold text-teal-400 block mb-1">
                      Verified Computed Context Utilized:
                    </span>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {msg.verifiedFacts.map((fact, fIdx) => (
                        <li key={fIdx}>{fact}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="text-[10px] text-slate-500 mt-1 px-1 flex items-center gap-2">
                <span>{msg.timestamp}</span>
                {msg.modelUsed && (
                  <span className="text-slate-400">• Generated by {msg.modelUsed}</span>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-teal-400 italic p-2">
              <Sparkles className="w-4 h-4 animate-spin" />
              Grounded research engine synthesising answer...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
          <input
            type="text"
            placeholder="Ask a question about network centrality, Louvain communities, or TOPSIS..."
            value={inputQuestion}
            onChange={e => setInputQuestion(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500"
          />
          <Button
            size="md"
            onClick={() => handleSendMessage()}
            isLoading={isLoading}
            disabled={!inputQuestion.trim()}
            icon={<Send className="w-4 h-4" />}
          >
            Send
          </Button>
        </div>
      </Card>
    </div>
  );
};
