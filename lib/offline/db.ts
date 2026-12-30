import Dexie, { type Table } from "dexie";

export type CachedQuestion = {
  id: string;
  packId: string;
  prompt: string;
  options: { id: string; text: string }[];
  subjectId: string;
  topicId: string;
  difficulty: "easy" | "medium" | "hard";
  packVersion: number;
};

export type PendingAttempt = {
  clientAttemptId: string;
  sessionId: string;
  questionId: string;
  selectedOption: string;
  elapsedMs: number;
  createdAt: string;
};

class PassAllDatabase extends Dexie {
  questions!: Table<CachedQuestion, string>;
  pendingAttempts!: Table<PendingAttempt, string>;
  constructor() {
    super("passall-offline-v1");
    this.version(1).stores({
      questions: "id, packId, subjectId, topicId, packVersion",
      pendingAttempts: "clientAttemptId, sessionId, createdAt",
    });
  }
}

export const offlineDb = new PassAllDatabase();
