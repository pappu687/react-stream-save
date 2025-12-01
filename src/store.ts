// store.ts (Zustand store with autosave queue)
import { create } from "zustand";
import { nanoid } from "nanoid";
import { useDebouncedCallback } from "use-debounce";

type QuestionType = "text" | "multiple_choice" | "checkbox" | "dropdown" | "rating";

interface BaseQuestion {
  id: string;
  type: QuestionType;
  title: string;
  required: boolean;
}

interface TextQuestion extends BaseQuestion {
  type: "text";
  placeholder: string;
  maxLength?: number;
}

interface MultipleChoiceQuestion extends BaseQuestion {
  type: "multiple_choice" | "checkbox" | "dropdown";
  options: string[];
  allowOther?: boolean;
}

interface RatingQuestion extends BaseQuestion {
  type: "rating";
  scale: 5 | 7 | 10;
  labels?: { low: string; high: string };
}

type Question = TextQuestion | MultipleChoiceQuestion | RatingQuestion;

interface SurveyState {
  questions: Question[];
  selectedId: string | null;
  selectQuestion: (id: string) => void;
  addQuestion: () => void;
  updateQuestion: (id: string, updates: Partial<Question>) => void;
}

const initialQuestions: Question[] = [
  { id: "1", type: "text", title: "Your name", required: true, placeholder: "Enter your name" },
  { id: "2", type: "multiple_choice", title: "Favorite color?", required: false, options: ["Red", "Blue", "Green"], allowOther: true },
  { id: "3", type: "checkbox", title: "Interests", required: true, options: ["Sports", "Music", "Travel", "Food"] },
  { id: "4", type: "dropdown", title: "Country", required: true, options: ["USA", "Canada", "UK", "Australia"] },
  { id: "5", type: "rating", title: "How satisfied are you?", required: true, scale: 5, labels: { low: "Not at all", high: "Very" } },
];

export const useSurveyStore = create<SurveyState>((set, get) => {
  // Debounced save trigger
  const triggerSave = useDebouncedCallback(
    async (changedQuestion: Question) => {
      // This runs on main thread briefly, but actual HTTP is offloaded
      const workerApi = (window as any).workerApi;
      if (workerApi) {
        await workerApi.queueSave(changedQuestion);
      } else {
        // Fallback: simulate save
        await fakeApiSave(changedQuestion);
      }
    },
    800 // debounce
  );

  return {
    questions: initialQuestions,
    selectedId: initialQuestions[0].id,

    selectQuestion: (id: string) => set({ selectedId: id }),

    addQuestion: () =>
      set((state) => ({
        questions: [
          ...state.questions,
          {
            id: nanoid(),
            type: "text",
            title: "New Question",
            required: false,
            placeholder: "",
          },
        ],
        selectedId: state.questions[state.questions.length - 1].id,
      })),

    updateQuestion: (id: string, updates: Partial<Question>) => {
      set((state) => {
        const updated = state.questions.map((q) =>
          q.id === id ? { ...q, ...updates } : q
        );

        const changedQuestion = updated.find((q) => q.id === id)!;
        triggerSave(changedQuestion); // Auto-save debounced

        return { questions: updated };
      });
    },
  };
});

// Fake API
async function fakeApiSave(question: Question) {
  return new Promise((resolve) => setTimeout(() => {
    console.log("Saved to server:", question.title);
    resolve(true);
  }, 1000));
}