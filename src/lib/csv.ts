// src/lib/csv.ts
export function parseCSV(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let current = "", inQuotes = false, row: string[] = [];

  for (let i = 0; i < text.length; i++) {
    const char = text[i], next = text[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') { current += '"'; i++; }
      else if (char === '"') { inQuotes = false; }
      else { current += char; }
    } else {
      if (char === '"') { inQuotes = true; }
      else if (char === ",") { row.push(current.trim()); current = ""; }
      else if (char === "\n" || char === "\r") {
        if (char === "\r" && next === "\n") i++;
        row.push(current.trim());
        if (row.some((c) => c.length > 0)) rows.push(row);
        row = []; current = "";
      } else { current += char; }
    }
  }
  if (current.length > 0 || row.length > 0) {
    row.push(current.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase().trim());
  return rows.slice(1).map((cols) => {
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => { rec[h] = cols[idx] ?? ""; });
    return rec;
  });
}

export function toCSV(headers: string[], data: (string | number | boolean | null | undefined)[][]): string {
  const escape = (val: unknown) => {
    const str = String(val ?? "");
    return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str.replace(/"/g, '""')}"` : str;
  };
  return [headers.map(escape).join(","), ...data.map((r) => r.map(escape).join(","))].join("\n");
}