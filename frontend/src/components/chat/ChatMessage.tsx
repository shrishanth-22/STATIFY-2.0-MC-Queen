import React, { useState } from 'react';
import { 
  Bot, 
  User as UserIcon, 
  Copy, 
  Check, 
  Edit3, 
  RefreshCw, 
  ThumbsUp, 
  ThumbsDown,
  AlertTriangle 
} from 'lucide-react';
import { ThinkingChecklist } from './ThinkingChecklist';

export interface ChatMessageData {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isStreaming?: boolean;
}

interface ChatMessageProps {
  message: ChatMessageData;
  index: number;
  isLast: boolean;
  onCopy: (id: string, text: string) => void;
  onEdit: (id: string, text: string) => void;
  onRetry: () => void;
  onLike: () => void;
  onDislike: () => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  isLast,
  onCopy,
  onEdit,
  onRetry,
  onLike,
  onDislike
}) => {
  const isUser = message.sender === 'user';
  const [isEditing, setIsEditing] = useState(false);
  const [editVal, setEditVal] = useState(message.text);
  const [copied, setCopied] = useState(false);

  const handleCopyTrigger = () => {
    onCopy(message.id, message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveEdit = () => {
    if (!editVal.trim()) return;
    onEdit(message.id, editVal);
    setIsEditing(false);
  };

  const cleanErrorMessage = (text: string): string => {
    if (text.includes('Error 429') || text.includes('quota') || text.includes('RESOURCE_EXHAUSTED') || text.includes('RESOURCEEXHAUSTED') || text.includes('exceeded your current quota')) {
      return 'Gemini API free tier daily quota or rate limit exceeded. Please wait a minute or check your plan and billing details.';
    }
    if (text.includes('Error 401') || text.includes('API key') || text.includes('API_KEY_INVALID')) {
      return 'Invalid Gemini API key. Please check your credentials settings.';
    }
    if (text.includes('Error 500') || text.includes('Internal Server Error')) {
      return 'Internal server error on the strategist backend. Please inspect backend terminal logs.';
    }
    if (text.includes('model unreachable') || text.includes('Connection failed') || text.includes('Strategic session interrupted')) {
      return 'The AI strategist session was interrupted. Please retry in a few moments.';
    }
    return text;
  };

  const formatMessageText = (text: string) => {
    if (!text) return [];

    const elements: React.ReactNode[] = [];

    if (text.includes('[Error]:') || text.includes('Strategic session interrupted') || text.includes('Quota exceeded') || text.includes('Error 429') || text.includes('exceeded your current quota')) {
      const friendlyText = cleanErrorMessage(text);
      elements.push(
        <div key="err-card" className="p-4 bg-brand-danger/10 border border-brand-danger/20 rounded-2xl flex flex-col gap-2 my-1 text-left font-sans w-full max-w-full">
          <div className="flex items-center gap-2 text-brand-danger font-bold text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            STRATEGIST INTERRUPTED
          </div>
          <p className="text-[11px] text-gray-300 leading-relaxed font-semibold break-words">
            {friendlyText}
          </p>
          <button
            onClick={onRetry}
            className="text-[10px] w-fit mt-1 bg-brand-danger/15 hover:bg-brand-danger/25 text-red-200 border border-brand-danger/25 px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider"
          >
            <RefreshCw className="w-3 h-3" /> Retry Analysis
          </button>
        </div>
      );
      return elements;
    }

    const paragraphs = text.split('\n');
    let insideTable = false;
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];
    let insideCodeBlock = false;
    let codeBlockContent: string[] = [];

    paragraphs.forEach((para, i) => {
      const trimmed = para.trim();

      if (trimmed.startsWith('```json') && (paragraphs.slice(i, i + 15).some(line => line.includes('"sync_type"')))) {
        insideCodeBlock = false;
        return;
      }

      if (trimmed.startsWith('{"sync_type"') || trimmed.startsWith('"sync_type"') || trimmed.startsWith('"data"') || (trimmed === '}' && !insideCodeBlock)) {
        return;
      }

      if (!insideCodeBlock && (trimmed.startsWith('Entering') || trimmed.startsWith('Calling') || trimmed.startsWith('Tool Output:') || trimmed.startsWith('Thought:') || trimmed.startsWith('Action:') || trimmed.startsWith('Observation:'))) {
        return;
      }

      if (trimmed.startsWith('```')) {
        if (insideCodeBlock) {
          insideCodeBlock = false;
          elements.push(
            <pre key={`code-${i}`} className="bg-[#0B1120] p-4 rounded-2xl font-mono text-[11px] text-brand-accent/90 border border-white/5 overflow-x-auto whitespace-pre my-3 leading-relaxed">
              {codeBlockContent.join('\n')}
            </pre>
          );
          codeBlockContent = [];
        } else {
          insideCodeBlock = true;
        }
        return;
      }

      if (insideCodeBlock) {
        codeBlockContent.push(para);
        return;
      }

      if (trimmed.startsWith('|')) {
        const cols = trimmed.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
        if (trimmed.includes('---')) {
          return;
        }
        if (!insideTable) {
          insideTable = true;
          tableHeaders = cols;
        } else {
          tableRows.push(cols);
        }
        return;
      } else if (insideTable) {
        insideTable = false;
        elements.push(
          <div key={`table-${i}`} className="overflow-x-auto my-3 border border-white/5 rounded-2xl">
            <table className="min-w-full divide-y divide-white/5 text-[11px] font-medium text-left">
              <thead className="bg-[#0B1120]/60">
                <tr>
                  {tableHeaders.map((h, idx) => (
                    <th key={idx} className="px-4 py-2 text-white uppercase tracking-wider font-extrabold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/2 bg-[#151D2F]/30">
                {tableRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-2 text-gray-300">{formatInlineMarkdown(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableHeaders = [];
        tableRows = [];
      }

      if (trimmed.startsWith('>')) {
        elements.push(
          <blockquote key={i} className="border-l-2 border-brand-primary/40 pl-4 py-1 italic my-2 text-xs md:text-sm text-gray-400">
            {formatInlineMarkdown(trimmed.replace(/^>\s*/, ''))}
          </blockquote>
        );
        return;
      }

      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        const itemText = trimmed.replace(/^[*|-]\s+/, '');
        elements.push(
          <ul key={i} className="list-disc list-inside pl-4 text-xs md:text-sm text-gray-300 leading-relaxed py-0.5">
            <li>{formatInlineMarkdown(itemText)}</li>
          </ul>
        );
        return;
      }

      if (trimmed.startsWith('###')) {
        elements.push(
          <h4 key={i} className="text-xs font-black uppercase text-brand-primary tracking-wider pt-3 pb-1">
            {trimmed.replace('###', '').trim()}
          </h4>
        );
        return;
      }

      if (trimmed.startsWith('##')) {
        elements.push(
          <h3 key={i} className="text-sm font-black text-white pt-4 pb-1 border-b border-white/5">
            {trimmed.replace('##', '').trim()}
          </h3>
        );
        return;
      }

      if (trimmed === '') return;

      elements.push(
        <p key={i} className="text-xs md:text-sm leading-relaxed mb-2 last:mb-0 text-gray-300 break-words whitespace-pre-wrap font-medium">
          {formatInlineMarkdown(trimmed)}
        </p>
      );
    });

    return elements;
  };

  const formatInlineMarkdown = (text: string) => {
    const linkRegex = /\[(.*?)\]\((.*?)\)/g;
    const boldRegex = /\*\*(.*?)\*\*/g;
    const italicRegex = /[*_](.*?)[*_]/g;
    const codeRegex = /`(.*?)`/g;

    let parts: React.ReactNode[] = [text];

    const applyRegex = (regex: RegExp, replacer: (match: string, p1: string, p2?: string) => React.ReactNode) => {
      const newParts: React.ReactNode[] = [];
      parts.forEach(part => {
        if (typeof part !== 'string') {
          newParts.push(part);
          return;
        }
        let lastIndex = 0;
        let match;
        regex.lastIndex = 0;
        while ((match = regex.exec(part)) !== null) {
          if (match.index > lastIndex) {
            newParts.push(part.slice(lastIndex, match.index));
          }
          newParts.push(replacer(match[0], match[1], match[2]));
          lastIndex = regex.lastIndex;
        }
        if (lastIndex < part.length) {
          newParts.push(part.slice(lastIndex));
        }
      });
      parts = newParts;
    };

    applyRegex(linkRegex, (m, txt, url) => (
      <a key={m} href={url} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline font-bold">
        {txt}
      </a>
    ));
    applyRegex(boldRegex, (m, txt) => <strong key={m} className="font-extrabold text-white">{txt}</strong>);
    applyRegex(italicRegex, (m, txt) => <em key={m} className="italic text-gray-300">{txt}</em>);
    applyRegex(codeRegex, (m, code) => (
      <code key={m} className="bg-[#0B1120] border border-white/5 px-1.5 py-0.5 rounded-lg font-mono text-[10px] text-brand-accent">
        {code}
      </code>
    ));

    return parts.length === 1 ? parts[0] : parts;
  };

  const formattedContent = formatMessageText(message.text);
  const isEmpty = formattedContent.every(item => item === null);
  if (isEmpty && !message.isStreaming) return null;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex flex-row items-start gap-4 max-w-[85%] lg:max-w-[75%] ${isUser ? 'flex-row-reverse' : ''}`}>
        
        {}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm ${
          isUser 
            ? 'bg-brand-primary/10 border-brand-primary/20 text-indigo-400' 
            : 'bg-brand-accent/10 border-brand-accent/20 text-brand-accent'
        }`}>
          {isUser ? <UserIcon className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
        </div>

        {}
        <div className="space-y-1.5 text-left flex-1 min-w-0 max-w-full">
          <div className={`rounded-2xl px-5 py-3.5 border relative break-words whitespace-pre-wrap overflow-hidden ${
            isUser
              ? 'bg-brand-primary/10 border-brand-primary/20 text-slate-100 shadow-sm'
              : 'bg-brand-card border-white/5 shadow-md'
          }`}>
            
            {}
            {isUser && isEditing ? (
              <div className="space-y-2 py-1">
                <input
                  type="text"
                  value={editVal}
                  onChange={e => setEditVal(e.target.value)}
                  className="bg-[#0B1120] text-xs font-semibold text-white border border-white/10 rounded-lg px-2.5 py-2 w-full focus:outline-none focus:border-brand-primary/50"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="text-[9px] font-bold text-gray-500 uppercase px-2 py-1 rounded hover:bg-white/5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="text-[9px] font-bold bg-brand-primary hover:bg-brand-primary/90 text-white uppercase px-2.5 py-1 rounded-lg shadow-sm cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                {formattedContent}
              </div>
            )}

            {}
            {message.isStreaming && (
              <ThinkingChecklist streamText={message.text} />
            )}
          </div>

          {}
          <div className={`flex items-center gap-3 px-1 text-[9px] text-gray-500 font-bold ${
            isUser ? 'justify-end font-sans' : 'justify-start font-sans'
          }`}>
            <span>{message.timestamp}</span>

            {}
            {!isUser && !message.isStreaming && (
              <button
                onClick={handleCopyTrigger}
                className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                title="Copy response text"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-brand-accent" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy
                  </>
                )}
              </button>
            )}

            {}
            {isUser && (
              <button
                onClick={() => {
                  setIsEditing(true);
                  setEditVal(message.text);
                }}
                className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                title="Edit text prompt"
              >
                <Edit3 className="w-3 h-3" /> Edit
              </button>
            )}

            {}
            {!isUser && isLast && !message.isStreaming && (
              <button
                onClick={onRetry}
                className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                title="Regenerate suggestions"
              >
                <RefreshCw className="w-3 h-3" /> Regenerate
              </button>
            )}

            {}
            {!isUser && !message.isStreaming && (
              <div className="flex items-center gap-1.5 border-l border-white/5 pl-2.5">
                <button
                  onClick={onLike}
                  className="hover:text-brand-accent transition-colors cursor-pointer"
                  title="Like strategy advice"
                >
                  <ThumbsUp className="w-3 h-3" />
                </button>
                <button
                  onClick={onDislike}
                  className="hover:text-brand-danger transition-colors cursor-pointer"
                  title="Dislike strategy advice"
                >
                  <ThumbsDown className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
