// saveWorker.ts (Web Worker)
import * as Comlink from "comlink";

const pending: any[] = [];
let isSaving = false;

async function queueSave(question: any) {
  pending.push(question);

  if (isSaving) return;
  isSaving = true;

  // Notify UI
  Comlink.expose.onSaveStart?.();

  while (pending.length > 0) {
    const batch = pending.splice(0, 10); // batch 10
    await saveBatch(batch);
    await new Promise((r) => setTimeout(r, 300)); // rate limit
  }

  isSaving = false;
  Comlink.expose.onSaveComplete?.();
}

async function saveBatch(batch: any[]) {
  // Simulate network delay
  await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));
  console.log("Worker saved batch:", batch.map((q: any) => q.id));
}

const api = {
  queueSave,
  onSaveStart: () => {},
  onSaveComplete: () => {},
};

Comlink.expose(api);

// In vite/react: expose via window in App.tsx
declare global {
  interface Window {
    workerApi: any;
  }
}

// In App.tsx, after worker creation:
window.workerApi = workerApi;