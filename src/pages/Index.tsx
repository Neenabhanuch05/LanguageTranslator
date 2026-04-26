import { useMemo, useRef, useState } from "react";
import {
  Binary,
  Code2,
  Cpu,
  Eraser,
  FileCode2,
  Hash,
  Play,
  Terminal,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CodeOutput } from "@/components/CodeOutput";
import { StatCard } from "@/components/StatCard";
import { StatusBadge, type Status } from "@/components/StatusBadge";
import { countTokens, translateAlgorithm } from "@/lib/translator";

const PLACEHOLDER = `START
READ A, B
C = A + B
WRITE C
END`;

const SAMPLES: { label: string; code: string }[] = [
  {
    label: "Sum of two numbers",
    code: `START\nREAD A, B\nC = A + B\nWRITE C\nEND`,
  },
  {
    label: "Conditional max",
    code: `START\nREAD A, B\nIF A > B THEN\n  MAX = A\nELSE\n  MAX = B\nENDIF\nWRITE MAX\nEND`,
  },
  {
    label: "Loop sum 1..N",
    code: `START\nREAD N\nSUM = 0\nFOR I = 1 TO N\n  SUM = SUM + I\nENDFOR\nWRITE SUM\nEND`,
  },
];

const Index = () => {
  const [input, setInput] = useState(PLACEHOLDER);
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [execMs, setExecMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const tokenCount = useMemo(() => countTokens(input), [input]);
  const lineCount = useMemo(
    () => (input.length === 0 ? 0 : input.split(/\r?\n/).length),
    [input]
  );

  const runTranslator = async () => {
    setStatus("running");
    setLoading(true);
    setError(null);
    setOutput("");
    const start = performance.now();

    // Simulate Lex–Yacc backend latency for the demo.
    await new Promise((r) => setTimeout(r, 450));

    try {
      const { code, warnings } = translateAlgorithm(input);
      const elapsed = performance.now() - start;
      setOutput(code);
      setExecMs(elapsed);
      setStatus("success");
      if (warnings.length > 0) {
        toast({
          title: "Translated with warnings",
          description: warnings.slice(0, 3).join(" · "),
        });
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "Translation failed.";
      setError(message);
      setStatus("error");
      setExecMs(performance.now() - start);
    } finally {
      setLoading(false);
    }
  };

  const clearInput = () => {
    setInput("");
    setOutput("");
    setError(null);
    setStatus("idle");
    setExecMs(null);
    inputRef.current?.focus();
  };

  const loadSample = (code: string) => {
    setInput(code);
    setStatus("idle");
    setOutput("");
    setError(null);
    setExecMs(null);
  };

  return (
    <div className="relative min-h-screen bg-background bg-gradient-glow">
      {/* Header */}
      <header className="bg-gradient-header text-primary-foreground shadow-elegant-lg">
        <div className="container mx-auto flex flex-col gap-4 px-6 py-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/20">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                Algorithm to Code Translator
              </h1>
              <p className="text-sm text-primary-foreground/80">
                Lex–Yacc powered pseudocode → C compiler
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main grid */}
      <main className="container mx-auto grid grid-cols-1 gap-6 px-6 py-8 lg:grid-cols-12">
        {/* Left — Input */}
        <section className="animate-fade-in lg:col-span-4">
          <div className="flex h-full flex-col rounded-xl border border-border bg-gradient-card shadow-elegant">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <FileCode2 className="h-5 w-5 text-primary" />
                <h2 className="font-semibold">Algorithm Input</h2>
              </div>
              <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                Pseudocode
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={PLACEHOLDER}
                spellCheck={false}
                className="min-h-[360px] flex-1 resize-none border-border/60 bg-background/60 font-mono-code text-sm leading-relaxed focus-visible:ring-primary/40"
              />
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Try a sample
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => loadSample(s.code)}
                      className="rounded-md border border-border/60 bg-background px-2.5 py-1 text-xs text-muted-foreground transition-base hover:border-primary/40 hover:text-foreground"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Center — Controls */}
        <section className="animate-fade-in lg:col-span-3">
          <div className="flex h-full flex-col gap-5 rounded-xl border border-border bg-gradient-card p-5 shadow-elegant">
            <div className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-accent" />
              <h2 className="font-semibold">Controls & Stats</h2>
            </div>

            <div className="flex flex-col gap-2">
              <Button
                onClick={runTranslator}
                disabled={loading || input.trim().length === 0}
                size="lg"
                className="w-full bg-gradient-header font-semibold text-primary-foreground shadow-elegant transition-base hover:shadow-glow"
              >
                <Play className="mr-2 h-4 w-4" />
                {loading ? "Running…" : "Run Translator"}
              </Button>
              <Button
                onClick={clearInput}
                variant="outline"
                size="lg"
                className="w-full"
              >
                <Eraser className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Status
              </p>
              <StatusBadge status={status} />
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Metrics
              </p>
              <StatCard label="Tokens" value={String(tokenCount)} Icon={Hash} accent="info" />
              <StatCard
                label="Exec Time"
                value={execMs !== null ? `${execMs.toFixed(1)} ms` : "—"}
                Icon={Timer}
                accent="accent"
              />
              <StatCard label="Lines" value={String(lineCount)} Icon={Binary} accent="primary" />
            </div>

            <div className="mt-auto rounded-lg border border-dashed border-border/70 bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
              Pipeline: <span className="font-medium text-foreground">Input</span> →{" "}
              <span className="font-medium text-foreground">Lex (tokens)</span> →{" "}
              <span className="font-medium text-foreground">Yacc (parse)</span> →{" "}
              <span className="font-medium text-foreground">C Code</span>
            </div>
          </div>
        </section>

        {/* Right — Output */}
        <section className="animate-fade-in lg:col-span-5">
          <div className="flex h-full flex-col rounded-xl border border-border bg-gradient-card shadow-elegant">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-accent" />
                <h2 className="font-semibold">Generated C Code</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-destructive/80" />
                <span className="flex h-2.5 w-2.5 rounded-full bg-warning/80" />
                <span className="flex h-2.5 w-2.5 rounded-full bg-success/80" />
              </div>
            </div>
            <div className="flex-1 p-5">
              <CodeOutput code={output} loading={loading} error={error} />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        Algorithm → Lex–Yacc → C · Built for academic demo
      </footer>
    </div>
  );
};

export default Index;
