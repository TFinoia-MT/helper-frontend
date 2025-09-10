'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeExternalLinks from 'rehype-external-links';

type Msg = { role: 'user' | 'assistant'; text: string };

// allow target/rel on links when sanitizing
const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    a: [
      ...(defaultSchema.attributes?.a || []),
      ['target', ['_self', '_blank', '_parent', '_top']],
      ['rel', ['nofollow', 'noopener', 'noreferrer']],
    ],
  },
};

export default function Home() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Prefer NEXT_PUBLIC_API_URL, fallback to relative if unset
  const apiBase = (process.env.NEXT_PUBLIC_API_URL as string) || '';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    setSessionId(crypto.randomUUID());
  }, []);

  async function submit() {
    const q = question.trim();
    if (!q) return;

    setMessages((m) => [...m, { role: 'user', text: q }]);
    setQuestion('');
    setLoading(true);

    // add empty assistant message to stream into
    setMessages((m) => [...m, { role: 'assistant', text: '' }]);

    try {
      const res = await fetch(`${apiBase}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, session_id: sessionId }),
      });
      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let answerText = '';

      while (!done) {
        const { value, done: streamDone } = await reader.read();
        done = streamDone;
        if (value) {
          answerText += decoder.decode(value, { stream: true });
          setMessages((m) => {
            const msgs = [...m];
            const last = msgs.length - 1;
            if (last >= 0 && msgs[last].role === 'assistant') {
              msgs[last] = { role: 'assistant', text: answerText };
            }
            return msgs;
          });
        }
      }
    } catch (e) {
      console.error('Fetch error:', e);
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: 'Network error. Check console for details.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  // typed code renderer (fixes the "inline" error and avoids spreading onto <pre>)
  const CodeRenderer = (
    props: React.ComponentProps<'code'> & { inline?: boolean }
  ) => {
    const { children, className } = props;
    const isInline = (props as any).inline; // react-markdown passes inline at runtime

    if (isInline) {
      return (
        <code className={`px-1 py-0.5 rounded bg-zinc-200/60 text-zinc-900 ${className || ''}`}>
          {children}
        </code>
      );
    }
    return (
      <pre className="bg-zinc-900 text-zinc-100 rounded-md p-3 overflow-auto">
        <code className={className}>{children}</code>
      </pre>
    );
  };

  return (
    <main className="mx-auto max-w-5xl p-4 space-y-4">
      {/* Chat history */}
      <div className="flex flex-col gap-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              m.role === 'user'
                ? 'self-end max-w-xl rounded-lg p-3 bg-white shadow'
                : 'self-start max-w-2xl p-3 rounded-lg bg-emerald-50/40'
            }
          >
            {/* role badge */}
            <div
              className={`mb-2 text-[10px] font-semibold tracking-wider ${
                m.role === 'user' ? 'text-right' : 'text-left'
              }`}
              aria-label={m.role === 'user' ? 'User message' : 'Helper message'}
            >
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ring-1 ${
                  m.role === 'user'
                    ? 'bg-emerald-600 text-white ring-emerald-900/10'
                    : 'bg-[color:var(--m-green-700)]/80 text-white ring-white/10'
                }`}
              >
                {m.role === 'user' ? 'USER' : 'HELPER'}
              </span>
            </div>

            {/* message content */}
            {m.role === 'user' ? (
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {m.text}
              </div>
            ) : (
              <div
                className="
                  prose max-w-none text-sm leading-relaxed
                  [--tw-prose-body:theme(colors.white)]
                  [--tw-prose-headings:theme(colors.white)]
                  [--tw-prose-links:theme(colors.white)]
                  [--tw-prose-bullets:theme(colors.white)]
                  [--tw-prose-counters:theme(colors.white)]
                  [--tw-prose-bold:theme(colors.white)]
                "
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[
                    [rehypeExternalLinks, { target: '_blank', rel: ['nofollow', 'noopener', 'noreferrer'] }],
                    [rehypeSanitize, sanitizeSchema],
                  ]}
                  components={{
                    code: CodeRenderer,
                    a: (props) => (
                      <a {...props} className="underline underline-offset-2 hover:no-underline" />
                    ),
                  }}
                >
                  {m.text}
                </ReactMarkdown>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="space-y-2">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          disabled={loading}
          placeholder="Type your question and press Enter…"
          className="w-full p-3 border rounded-md shadow-sm focus:outline-none focus:ring focus:ring-emerald-300 disabled:opacity-60"
          rows={3}
        />
        <button
          disabled={loading}
          onClick={submit}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md transition disabled:opacity-60"
        >
          {loading ? 'Asking…' : 'Ask'}
        </button>
      </div>
    </main>
  );
}
