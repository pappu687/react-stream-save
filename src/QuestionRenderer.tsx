// QuestionRenderer.tsx
import { useSurveyStore } from "./store";

const renderers: any = {
  text: (q: any) => <input type="text" placeholder={q.placeholder} className="w-full p-4 border rounded-lg" readOnly />,
  multiple_choice: (q: any) => (
    <div className="space-y-3">
      {q.options.map((opt: string, i: number) => (
        <label key={i} className="flex items-center gap-3">
          <input type="radio" name={q.id} disabled />
          <span>{opt}</span>
        </label>
      ))}
      {q.allowOther && <label className="flex items-center gap-3"><input type="radio" disabled /> Other</label>}
    </div>
  ),
  checkbox: (q: any) => (
    <div className="space-y-3">
      {q.options.map((opt: string, i: number) => (
        <label key={i} className="flex items-center gap-3">
          <input type="checkbox" disabled />
          <span>{opt}</span>
        </label>
      ))}
    </div>
  ),
  dropdown: (q: any) => (
    <select className="w-full p-4 border rounded-lg">
      <option>Select...</option>
      {q.options.map((opt: string, i: number) => (
        <option key={i}>{opt}</option>
      ))}
    </select>
  ),
  rating: (q: any) => (
    <div className="flex gap-4 justify-center">
      {Array.from({ length: q.scale }, (_, i) => (
        <button key={i} className="text-4xl">★</button>
      ))}
      {q.labels && (
        <div className="text-sm text-gray-600 w-full flex justify-between">
          <span>{q.labels.low}</span>
          <span>{q.labels.high}</span>
        </div>
      )}
    </div>
  ),
};

export function QuestionRenderer({ questionId }: { questionId: string }) {
  const { questions, updateQuestion } = useSurveyStore();
  const question = questions.find((q: any) => q.id === questionId);

  if (!question) return null;

  return (
    <div className="max-w-2xl mx-auto bg-white p-10 rounded-xl shadow-lg">
      <input
        value={question.title}
        onChange={(e) => updateQuestion(questionId, { title: e.target.value })}
        className="text-2xl font-bold w-full mb-6 border-b-2 border-gray-300 focus:border-blue-500 outline-none"
        placeholder="Question title"
      />
      <div className="mt-8">{renderers[question.type](question)}</div>
      <label className="flex items-center gap-3 mt-8">
        <input
          type="checkbox"
          checked={question.required}
          onChange={(e) => updateQuestion(questionId, { required: e.target.checked })}
        />
        <span>Required</span>
      </label>
    </div>
  );
}