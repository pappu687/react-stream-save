// PropertyPanel.tsx
import { useSurveyStore } from './store';

export function PropertyPanel({ questionId }: { questionId: string }) {
  const { questions, updateQuestion } = useSurveyStore();
  const question = questions.find((q: any) => q.id === questionId);

  if (!question) return null;

  return (
    <div className="space-y-6">
      {question.type === 'text' && (
        <>
          <div>
            <label className="block text-sm font-medium mb-1">
              Placeholder
            </label>
            <input
              value={(question as any).placeholder || ''}
              onChange={(e) =>
                updateQuestion(questionId, { placeholder: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Max Length</label>
            <input
              type="number"
              value={(question as any).maxLength || ''}
              onChange={(e) =>
                updateQuestion(questionId, {
                  maxLength: e.target.value ? +e.target.value : undefined,
                })
              }
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
        </>
      )}

      {(question.type === 'multiple_choice' ||
        question.type === 'checkbox' ||
        question.type === 'dropdown') && (
        <>
          <div>
            <label className="block text-sm font-medium mb-1">
              Options (one per line)
            </label>
            <textarea
              value={question.options.join('\n')}
              onChange={(e) =>
                updateQuestion(questionId, {
                  options: e.target.value.split('\n').filter(Boolean),
                })
              }
              rows={6}
              className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
            />
          </div>
          {question.type === 'multiple_choice' && (
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={!!question.allowOther}
                onChange={(e) =>
                  updateQuestion(questionId, { allowOther: e.target.checked })
                }
              />
              <span>Allow "Other"</span>
            </label>
          )}
        </>
      )}

      {question.type === 'rating' && (
        <>
          <div>
            <label className="block text-sm font-medium mb-1">Scale</label>
            <select
              value={question.scale}
              onChange={(e) =>
                updateQuestion(questionId, { scale: +e.target.value as any })
              }
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value={5}>1–5</option>
              <option value={7}>1–7</option>
              <option value={10}>1–10</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Low Label</label>
            <input
              value={question.labels?.low || ''}
              onChange={(e) =>
                updateQuestion(questionId, {
                  labels: { ...(question.labels || {}), low: e.target.value },
                })
              }
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">High Label</label>
            <input
              value={question.labels?.high || ''}
              onChange={(e) =>
                updateQuestion(questionId, {
                  labels: { ...(question.labels || {}), high: e.target.value },
                })
              }
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
        </>
      )}
    </div>
  );
}
