// App.tsx
import { useState } from "react";
import { QuestionList } from "./QuestionList";
import { QuestionRenderer } from "./QuestionRenderer";
import { PropertyPanel } from "./PropertyPanel";
import { useSurveyStore } from "./store";
import * as worker from "comlink";
import { useEffect } from "react";

// Web Worker for saving (off main thread)
const saveWorker = new Worker(new URL("./saveWorker.ts", import.meta.url));
const workerApi = worker.wrap(saveWorker);

export default function App() {
  const { questions, selectedId, selectQuestion, addQuestion } = useSurveyStore();
  const [isSaving, setIsSaving] = useState(false);

  // Listen to save events from worker
  useEffect(() => {
    workerApi.onSaveStart(() => setIsSaving(true));
    workerApi.onSaveComplete(() => setIsSaving(false));
  }, []);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left: Question List */}
      <div className="w-80 border-r bg-white p-4 overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Questions</h2>
        <button
          onClick={addQuestion}
          className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          + Add Question
        </button>
        <QuestionList questions={questions} selectedId={selectedId} onSelect={selectQuestion} />
      </div>

      {/* Middle: Question Editor */}
      <div className="flex-1 p-8 bg-gray-100 overflow-y-auto">
        {selectedId ? (
          <QuestionRenderer questionId={selectedId} />
        ) : (
          <div className="text-gray-500 text-center mt-20">Select a question to edit</div>
        )}
      </div>

      {/* Right: Properties */}
      <div className="w-96 border-l bg-white p-6 overflow-y-auto">
        {selectedId ? (
          <>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Properties</h3>
              {isSaving && <span className="text-sm text-green-600">Saving...</span>}
            </div>
            <PropertyPanel questionId={selectedId} />
          </>
        ) : (
          <div className="text-gray-400">No question selected</div>
        )}
      </div>
    </div>
  );
}