// Lightweight client-side algorithm → C translator.
// Mirrors the Lex/Yacc demo grammar so the UI works without a backend.

export type TranslateResult = {
  code: string;
  warnings: string[];
};

const RESERVED = new Set([
  "START",
  "END",
  "READ",
  "WRITE",
  "PRINT",
  "IF",
  "THEN",
  "ELSE",
  "ENDIF",
  "WHILE",
  "DO",
  "ENDWHILE",
  "FOR",
  "TO",
  "ENDFOR",
]);

const indent = (n: number) => "    ".repeat(n);

const isNumeric = (s: string) => /^-?\d+(\.\d+)?$/.test(s);

const collectIdentifiers = (lines: string[]): string[] => {
  const ids = new Set<string>();
  const idRe = /[A-Za-z_][A-Za-z0-9_]*/g;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const matches = line.match(idRe) ?? [];
    for (const m of matches) {
      if (!RESERVED.has(m.toUpperCase()) && !isNumeric(m)) {
        ids.add(m);
      }
    }
  }
  return Array.from(ids);
};

const translateExpression = (expr: string): string =>
  expr
    .replace(/\s+AND\s+/gi, " && ")
    .replace(/\s+OR\s+/gi, " || ")
    .replace(/\bNOT\b/gi, "!")
    .replace(/<>/g, "!=")
    .replace(/(^|[^<>=!])=(?!=)/g, "$1==")
    .trim();

export function translateAlgorithm(input: string): TranslateResult {
  const warnings: string[] = [];
  const rawLines = input.split(/\r?\n/);
  const lines = rawLines.map((l) => l.trim()).filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { code: "// Empty algorithm — nothing to translate.", warnings };
  }

  const hasStart = lines[0].toUpperCase() === "START";
  const hasEnd = lines[lines.length - 1].toUpperCase() === "END";
  if (!hasStart) warnings.push('Missing "START" keyword.');
  if (!hasEnd) warnings.push('Missing "END" keyword.');

  const body = lines.slice(hasStart ? 1 : 0, hasEnd ? -1 : undefined);

  const identifiers = collectIdentifiers(body);

  const out: string[] = [];
  out.push("#include <stdio.h>");
  out.push("");
  out.push("int main() {");

  if (identifiers.length > 0) {
    out.push(`${indent(1)}int ${identifiers.join(", ")};`);
  }

  let depth = 1;
  const push = (s: string) => out.push(indent(depth) + s);

  for (const raw of body) {
    const line = raw.trim();
    const upper = line.toUpperCase();

    // READ A, B
    if (upper.startsWith("READ ")) {
      const vars = line
        .slice(5)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      if (vars.length > 0) {
        const fmt = vars.map(() => "%d").join(" ");
        const refs = vars.map((v) => `&${v}`).join(", ");
        push(`scanf("${fmt}", ${refs});`);
      }
      continue;
    }

    // WRITE C  /  PRINT C
    if (upper.startsWith("WRITE ") || upper.startsWith("PRINT ")) {
      const rest = line.replace(/^(WRITE|PRINT)\s+/i, "").trim();
      const parts = rest.split(",").map((p) => p.trim()).filter(Boolean);
      if (parts.length === 1 && /^[A-Za-z_][A-Za-z0-9_]*$/.test(parts[0])) {
        push(`printf("%d", ${parts[0]});`);
      } else {
        const fmt = parts.map(() => "%d").join(" ");
        push(`printf("${fmt}", ${parts.join(", ")});`);
      }
      continue;
    }

    // IF cond THEN
    if (/^IF\b/i.test(line) && /\bTHEN\b/i.test(line)) {
      const cond = line.replace(/^IF\b/i, "").replace(/\bTHEN\b.*$/i, "").trim();
      push(`if (${translateExpression(cond)}) {`);
      depth++;
      continue;
    }
    if (/^ELSE\b/i.test(line)) {
      depth--;
      push(`} else {`);
      depth++;
      continue;
    }
    if (/^ENDIF\b/i.test(line)) {
      depth--;
      push(`}`);
      continue;
    }

    // WHILE cond DO ... ENDWHILE
    if (/^WHILE\b/i.test(line)) {
      const cond = line.replace(/^WHILE\b/i, "").replace(/\bDO\b.*$/i, "").trim();
      push(`while (${translateExpression(cond)}) {`);
      depth++;
      continue;
    }
    if (/^ENDWHILE\b/i.test(line)) {
      depth--;
      push(`}`);
      continue;
    }

    // FOR I = 1 TO N
    const forMatch = line.match(/^FOR\s+([A-Za-z_]\w*)\s*=\s*(.+?)\s+TO\s+(.+)$/i);
    if (forMatch) {
      const [, v, from, to] = forMatch;
      push(`for (${v} = ${from.trim()}; ${v} <= ${to.trim()}; ${v}++) {`);
      depth++;
      continue;
    }
    if (/^ENDFOR\b/i.test(line)) {
      depth--;
      push(`}`);
      continue;
    }

    // Assignment: X = expr
    const assign = line.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
    if (assign) {
      const [, lhs, rhs] = assign;
      push(`${lhs} = ${rhs.trim()};`);
      continue;
    }

    warnings.push(`Unrecognized statement: "${line}"`);
    push(`// Unrecognized: ${line}`);
  }

  while (depth > 1) {
    depth--;
    out.push(indent(depth) + "}");
  }

  out.push(`${indent(1)}return 0;`);
  out.push("}");

  return { code: out.join("\n"), warnings };
}

export function countTokens(input: string): number {
  return input.split(/\s+/).filter((x) => x).length;
}