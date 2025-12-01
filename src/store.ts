// store.ts (RxJS Store with Polling)
import { BehaviorSubject, Subject, interval } from 'rxjs';
import { map, filter, tap } from 'rxjs/operators';
import { nanoid } from 'nanoid';

export type QuestionType = "text" | "multiple_choice" | "checkbox" | "dropdown" | "rating";

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  title: string;
  required: boolean;
}

export interface TextQuestion extends BaseQuestion {
  type: "text";
  placeholder: string;
  maxLength?: number;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: "multiple_choice" | "checkbox" | "dropdown";
  options: string[];
  allowOther?: boolean;
}

export interface RatingQuestion extends BaseQuestion {
  type: "rating";
  scale: 5 | 7 | 10;
  labels?: { low: string; high: string };
}

export type Question = TextQuestion | MultipleChoiceQuestion | RatingQuestion;

interface SurveyState {
  questions: Question[];
  selectedId: string | null;
}

const initialQuestions: Question[] = [
  { id: "1", type: "text", title: "Your name", required: true, placeholder: "Enter your name" },
  { id: "2", type: "multiple_choice", title: "Favorite color?", required: false, options: ["Red", "Blue", "Green"], allowOther: true },
  { id: "3", type: "checkbox", title: "Interests", required: true, options: ["Sports", "Music", "Travel", "Food"] },
  { id: "4", type: "dropdown", title: "Country", required: true, options: ["USA", "Canada", "UK", "Australia"] },
  { id: "5", type: "rating", title: "How satisfied are you?", required: true, scale: 5, labels: { low: "Not at all", high: "Very" } },
];

// State Subjects
const state$ = new BehaviorSubject<SurveyState>({
  questions: initialQuestions,
  selectedId: initialQuestions[0].id,
});

// Track dirty (changed) questions
const dirtyQuestions = new Map<string, Question>();

// Stream for individual changes (keystroke level) - for internal tracking
const changes$ = new Subject<Question>();

// Subscribe to changes to track dirty questions
changes$.subscribe(question => {
  dirtyQuestions.set(question.id, question);
  console.log(`📝 Store: Question "${question.title}" marked as dirty. Total dirty: ${dirtyQuestions.size}`);
});

// RxJS Polling Stream - emits every 5 seconds with dirty questions
let pollCount = 0;
export const pollingStream$ = interval(5000).pipe(
  tap(() => {
    pollCount++;
    const timestamp = new Date().toLocaleTimeString();
    console.log('\n' + '🔔'.repeat(30));
    console.log(`⏰ RxJS POLL #${pollCount} at ${timestamp}`);
    console.log('🔔'.repeat(30));
  }),
  map(() => {
    // Get all dirty questions
    const batch = Array.from(dirtyQuestions.values());
    
    if (batch.length === 0) {
      console.log('📭 No changes to send');
      console.log('='.repeat(60) + '\n');
      return null;
    }
    
    // Clear dirty questions
    dirtyQuestions.clear();
    
    console.log(`📦 RxJS Stream: Emitting ${batch.length} changed question(s):`);
    batch.forEach((q, i) => {
      console.log(`   ${i + 1}. ${q.type} - "${q.title}" (ID: ${q.id})`);
    });
    console.log('='.repeat(60) + '\n');
    
    return batch;
  }),
  filter(batch => batch !== null) // Only emit when there are changes
);

// Actions
export const actions = {
  selectQuestion: (id: string) => {
    state$.next({ ...state$.value, selectedId: id });
  },

  addQuestion: () => {
    const newQuestion: TextQuestion = {
      id: nanoid(),
      type: "text",
      title: "New Question",
      required: false,
      placeholder: "",
    };
    const current = state$.value;
    state$.next({
      questions: [...current.questions, newQuestion as Question],
      selectedId: newQuestion.id,
    });
    // Emit change for the new question immediately
    changes$.next(newQuestion);
  },

  updateQuestion: (id: string, updates: Partial<Question>) => {
    const current = state$.value;
    const updatedQuestions = current.questions.map((q) =>
      q.id === id ? ({ ...q, ...updates } as Question) : q
    );
    
    state$.next({ ...current, questions: updatedQuestions });

    // Find and emit the changed question to the stream
    const changedQuestion = updatedQuestions.find(q => q.id === id);
    if (changedQuestion) {
      console.log(`� Store: Question "${changedQuestion.title}" marked as dirty. Total dirty: ${dirtyQuestions.size + 1}`);
      changes$.next(changedQuestion);
    }
  },
  
  // Helper to get current state snapshot
  getState: () => state$.value,
};

// Expose state as observable
export const surveyState$ = state$.asObservable();