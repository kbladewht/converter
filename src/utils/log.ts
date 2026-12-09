const MAX_LINES = 100;
const KEEP_LINES = 10;

export function appendLogLine(previous: string, line: string): string {
    const lines = previous ? previous.replace(/\n$/, "").split("\n") : [];
    const kept = lines.length > MAX_LINES ? lines.slice(lines.length - KEEP_LINES) : lines;
    return [...kept, line].join("\n") + "\n";
}
