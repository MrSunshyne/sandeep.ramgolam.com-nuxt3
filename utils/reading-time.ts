type MinimarkElement = [string, Record<string, unknown>, ...MinimarkNode[]];
type MinimarkNode = string | MinimarkElement;

export interface ContentBody {
  type?: string;
  value?: MinimarkNode[];
  children?: unknown[];
}

function collectText(node: unknown, out: string[]): void {
  if (typeof node === "string") {
    out.push(node);
    return;
  }
  if (Array.isArray(node)) {
    const [tag, , ...children] = node;
    if (tag === "style" || tag === "script") return;
    for (const child of children) {
      collectText(child, out);
    }
    return;
  }
  if (node && typeof node === "object") {
    const obj = node as { value?: unknown; children?: unknown[] };
    if (typeof obj.value === "string") {
      out.push(obj.value);
    } else if (Array.isArray(obj.value)) {
      for (const child of obj.value) {
        collectText(child, out);
      }
    }
    if (Array.isArray(obj.children)) {
      for (const child of obj.children) {
        collectText(child, out);
      }
    }
  }
}

export function extractNodeText(node: unknown): string {
  const parts: string[] = [];
  collectText(node, parts);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function estimateReadingTime(body: ContentBody | undefined): number {
  if (!body) return 1;
  const text = extractNodeText(body);
  const words = text ? text.split(/\s+/).length : 0;
  return Math.max(1, Math.round(words / 220));
}
