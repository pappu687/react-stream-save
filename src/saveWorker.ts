// saveWorker.ts (Web Worker with RxJS Polling)
import { interval } from 'rxjs';
import * as Comlink from "comlink";

// Store for accumulated changes (Map to keep only latest version of each question)
const pendingChanges = new Map<string, any>();
let pollCount = 0;

// Polling mechanism - check every 5 seconds
interval(5000).subscribe(async () => {
  pollCount++;
  const timestamp = new Date().toLocaleTimeString();
  
  console.log('\n' + '🔔'.repeat(30));
  console.log(`⏰ POLL #${pollCount} at ${timestamp}`);
  console.log('🔔'.repeat(30));
  
  if (pendingChanges.size === 0) {
    console.log('📭 No changes to send');
    console.log('='.repeat(60) + '\n');
    return;
  }
  
  // Get all pending changes
  const batch = Array.from(pendingChanges.values());
  
  // Clear the pending changes
  pendingChanges.clear();
  
  // Notify start of save
  if (onSaveStartCallback) onSaveStartCallback();
  
  console.log(`� Sending ${batch.length} changed question(s) to server:`);
  console.log('='.repeat(60));
  
  batch.forEach((question, index) => {
    console.log(`\n📝 Question #${index + 1}:`);
    console.log(`   ID: ${question.id}`);
    console.log(`   Type: ${question.type}`);
    console.log(`   Title: ${question.title}`);
    console.log(`   Required: ${question.required}`);
    
    // Log type-specific attributes
    if (question.type === 'text') {
      console.log(`   Placeholder: ${question.placeholder}`);
      if (question.maxLength) console.log(`   Max Length: ${question.maxLength}`);
    } else if (['multiple_choice', 'checkbox', 'dropdown'].includes(question.type)) {
      console.log(`   Options: [${question.options?.join(', ')}]`);
      console.log(`   Allow Other: ${question.allowOther}`);
    } else if (question.type === 'rating') {
      console.log(`   Scale: ${question.scale}`);
      if (question.labels) {
        console.log(`   Labels: Low="${question.labels.low}", High="${question.labels.high}"`);
      }
    }
  });
  
  console.log('\n' + '='.repeat(60));
  console.log('🌐 Sending to server...');
  
  // Simulate network delay and saving
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  console.log(`✅ Server saved ${batch.length} question(s) successfully`);
  console.log('='.repeat(60) + '\n');
  
  if (onSaveCompleteCallback) onSaveCompleteCallback();
});

let onSaveStartCallback: (() => void) | null = null;
let onSaveCompleteCallback: (() => void) | null = null;

function queueSave(question: any) {
  // Store the latest version of this question
  pendingChanges.set(question.id, question);
  console.log(`📥 Worker: Queued change for question "${question.title}" (ID: ${question.id}). Pending: ${pendingChanges.size}`);
}

function onSaveStart(callback: () => void) {
  onSaveStartCallback = callback;
}

function onSaveComplete(callback: () => void) {
  onSaveCompleteCallback = callback;
}

const api = {
  queueSave,
  onSaveStart,
  onSaveComplete,
};

Comlink.expose(api);