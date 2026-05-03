import type { Countdown, Tag } from "../types";

interface ExportData {
  version: 1;
  exportedAt: string;
  countdowns: Countdown[];
  tags: Tag[];
}

export function exportToJSON(countdowns: Countdown[], tags: Tag[]): void {
  const data: ExportData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    countdowns,
    tags,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `countdowns-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportFile(
  file: File
): Promise<{ countdowns: Countdown[]; tags: Tag[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as ExportData;
        if (!data.countdowns || !Array.isArray(data.countdowns)) {
          throw new Error("Invalid file format");
        }
        resolve({
          countdowns: data.countdowns,
          tags: data.tags ?? [],
        });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
