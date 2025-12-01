// QuestionList.tsx
import { useSurveyStore } from "./store";

export function QuestionList({ questions, selectedId, onSelect }: any) {
  const icons: any = {
    text: "✍️",
    multiple_choice: "🔘",
    checkbox: "☑️",
    dropdown: "▼",
    rating: "⭐",
  };

  return (
    <div className="space-y-2">
      {questions.map((q: any) => (
        <div
          key={q.id}
          onClick={() => onSelect(q.id)}
          className={`p-3 rounded-lg cursor-pointer flex items-center gap-3 transition ${
            selectedId === q.id ? "bg-blue-100 border-2 border-blue-500" : "bg-gray-50 hover:bg-gray-100 border-2 border-transparent"
          }`}
        >
          <span>{icons[q.type]}</span>
          <div>
            <div className="font-medium">{q.title || "Untitled"}</div>
            <div className="text-xs text-gray-500 capitalize">{q.type.replace("_", " ")}</div>
          </div>
        </div>
      ))}
    </div>
  );
}