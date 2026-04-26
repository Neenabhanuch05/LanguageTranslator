import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

interface Props {
  code: string;
  loading: boolean;
  error: string | null;
}

// Minimal C syntax highlighter — token-safe, escapes HTML.
const KEYWORDS = new Set([
  "int", "float", "double", "char", "void", "return", "if", "else",
  "while", "for", "do", "break", "continue", "include", "main",
]);

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const highlight = (code: string): string => {
  // Tokenize into strings, comments, numbers, idents, and other.
  const tokens: string[] = [];
  const re =
    /("(?:[^"\\]|\\.)*")|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(#\s*\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code)) !== null) {
    const [, str, comment, pre, num, ident, other] = m;
    if (str) {
      tokens.push(`<span style="color:hsl(var(--code-string))">${escapeHtml(str)}</span>`);
    } else if (comment) {
      tokens.push(`<span style="color:hsl(var(--code-comment));font-style:italic">${escapeHtml(comment)}</span>`);
    } else if (pre) {
      tokens.push(`<span style="color:hsl(var(--code-fn))">${escapeHtml(pre)}</span>`);
    } else if (num) {
      tokens.push(`<span style="color:hsl(var(--code-number))">${escapeHtml(num)}</span>`);
    } else if (ident) {
      if (KEYWORDS.has(ident)) {
        tokens.push(`<span style="color:hsl(var(--code-keyword));font-weight:600">${ident}</span>`);
      } else {
        tokens.push(escapeHtml(ident));
      }
    } else if (other) {
      tokens.push(escapeHtml(other));
    }
  }
  return tokens.join("");
};

export const CodeOutput = ({ code, loading, error }: Props) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [code, error]);

  return (
    <div
      ref={ref}
      className="code-block relative h-full min-h-[420px] overflow-auto rounded-lg border border-border/50 p-5 font-mono-code text-sm leading-relaxed shadow-inner"
    >
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[hsl(var(--code-bg))]/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 text-[hsl(var(--code-muted))]">
            <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--code-keyword))]" />
            <span className="text-sm">Lex–Yacc processing…</span>
          </div>
        </div>
      )}
      {error ? (
        <pre className="whitespace-pre-wrap text-destructive">{error}</pre>
      ) : code ? (
        <pre
          className="whitespace-pre"
          dangerouslySetInnerHTML={{ __html: highlight(code) }}
        />
      ) : (
        <div className="flex h-full min-h-[380px] items-center justify-center text-[hsl(var(--code-muted))]">
          <p className="text-sm">// Generated code will appear here</p>
        </div>
      )}
    </div>
  );
};