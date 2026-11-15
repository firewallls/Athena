import { randomUUID } from 'crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs';
import path from 'path';
import type { DemoAttempt, DemoDashboard, DemoExam, DemoQuestion } from '../shared/types/demo';

type ExamQuestion = DemoQuestion & { correctAnswer: number };
type ExamDefinition = Omit<DemoExam, 'questions'> & { questions: ExamQuestion[] };

export const DEMO_EXAMS: ExamDefinition[] = [
  {
    id: 'web-fundamentals',
    title: 'Web Fundamentals',
    subject: 'Computer science',
    description: 'Check your understanding of the building blocks of the web.',
    durationMinutes: 20,
    questions: [
      {
        id: 'html-purpose',
        prompt: 'What is HTML primarily used for?',
        options: ['Styling a page', 'Structuring page content', 'Managing server databases', 'Encrypting network traffic'],
        correctAnswer: 1,
      },
      {
        id: 'css-purpose',
        prompt: 'Which technology is primarily responsible for the visual presentation of a web page?',
        options: ['CSS', 'SQL', 'DNS', 'HTTP'],
        correctAnswer: 0,
      },
      {
        id: 'http-status',
        prompt: 'Which HTTP status code usually means a request succeeded?',
        options: ['301', '403', '200', '500'],
        correctAnswer: 2,
      },
    ],
  },
  {
    id: 'programming-basics',
    title: 'Programming Basics',
    subject: 'Computer science',
    description: 'A short practice quiz on variables, conditions, and loops.',
    durationMinutes: 15,
    questions: [
      {
        id: 'variable',
        prompt: 'What does a variable do in a program?',
        options: ['Stores a value', 'Displays a webpage', 'Connects to Wi-Fi', 'Compiles an operating system'],
        correctAnswer: 0,
      },
      {
        id: 'condition',
        prompt: 'What is the purpose of an if statement?',
        options: ['Repeat code a fixed number of times', 'Choose what to do based on a condition', 'Create a new file', 'Format a date'],
        correctAnswer: 1,
      },
      {
        id: 'loop',
        prompt: 'Which structure is designed to repeat a block of code?',
        options: ['A comment', 'A loop', 'A constant', 'A parameter'],
        correctAnswer: 1,
      },
    ],
  },
];

type StoredData = {
  attempts: DemoAttempt[];
};

export class DemoStore {
  private data: StoredData = { attempts: [] };
  private readonly lastCameraCaptureAt = new Map<string, number>();

  constructor(private readonly filePath: string) {}

  get cameraCaptureDirectory(): string {
    return path.join(path.dirname(this.filePath), 'camera-captures');
  }

  initialize(): void {
    mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (!existsSync(this.filePath)) {
      this.persist();
      return;
    }

    const parsed: unknown = JSON.parse(readFileSync(this.filePath, 'utf8'));
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('attempts' in parsed) ||
      !Array.isArray(parsed.attempts)
    ) {
      throw new Error('The saved demo data is invalid. Remove demo-data.json to create a fresh demo.');
    }
    this.data = { attempts: parsed.attempts as DemoAttempt[] };
  }

  getDashboard(): DemoDashboard {
    return {
      exams: DEMO_EXAMS.map((exam) => ({
        ...exam,
        questions: exam.questions.map(({ correctAnswer: _correct, ...question }) => question),
      })),
      attempts: this.data.attempts,
    };
  }

  getAttempt(attemptId: string): DemoAttempt {
    return this.findAttempt(attemptId);
  }

  startAttempt(examId: string): DemoAttempt {
    const exam = this.findExam(examId);
    const attempt: DemoAttempt = {
      id: randomUUID(),
      examId,
      startedAt: new Date().toISOString(),
      submittedAt: null,
      answers: {},
      score: null,
      totalQuestions: exam.questions.length,
    };
    this.data.attempts.unshift(attempt);
    this.persist();
    return attempt;
  }

  saveAnswer(attemptId: string, questionId: string, answerIndex: unknown): DemoAttempt {
    const attempt = this.findAttempt(attemptId);
    if (attempt.submittedAt) throw new Error('This exam has already been submitted.');
    const question = this.findExam(attempt.examId).questions.find(({ id }) => id === questionId);
    if (!question) throw new Error('The question does not belong to this exam.');
    if (
      typeof answerIndex !== 'number' ||
      !Number.isInteger(answerIndex) ||
      answerIndex < 0 ||
      answerIndex >= question.options.length
    ) {
      throw new TypeError('Answer must be a valid option index.');
    }

    attempt.answers[questionId] = answerIndex;
    this.persist();
    return attempt;
  }

  submitAttempt(attemptId: string): DemoAttempt {
    const attempt = this.findAttempt(attemptId);
    if (attempt.submittedAt) return attempt;

    const exam = this.findExam(attempt.examId);
    attempt.score = exam.questions.reduce(
      (score, question) => score + (attempt.answers[question.id] === question.correctAnswer ? 1 : 0),
      0,
    );
    attempt.submittedAt = new Date().toISOString();
    this.persist();
    return attempt;
  }

  saveCameraSnapshot(attemptId: string, dataUrl: unknown): string {
    const attempt = this.findAttempt(attemptId);
    if (attempt.submittedAt) throw new Error('Camera capture is only available during an active exam.');
    const exam = this.findExam(attempt.examId);
    const now = Date.now();
    const startedAt = Date.parse(attempt.startedAt);
    if (!Number.isFinite(startedAt) || now - startedAt >= exam.durationMinutes * 60_000) {
      throw new Error('Camera capture is only available while the exam timer is running.');
    }
    const lastCaptureAt = this.lastCameraCaptureAt.get(attemptId);
    if (lastCaptureAt !== undefined && now - lastCaptureAt < 6500) {
      throw new Error('Camera snapshots can only be saved every 7 seconds.');
    }
    if (typeof dataUrl !== 'string' || dataUrl.length > 2_800_000) {
      throw new TypeError('Camera snapshot is missing or too large.');
    }

    const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
    if (!match) throw new TypeError('Camera snapshot must be a JPEG image.');
    const image = Buffer.from(match[1], 'base64');
    if (
      image.length === 0 ||
      image.length > 2 * 1024 * 1024 ||
      image[0] !== 0xff ||
      image[1] !== 0xd8 ||
      image[image.length - 2] !== 0xff ||
      image[image.length - 1] !== 0xd9
    ) {
      throw new TypeError('Camera snapshot is not a valid JPEG image.');
    }

    mkdirSync(this.cameraCaptureDirectory, { recursive: true, mode: 0o700 });
    const fileName = `camera-${Date.now()}-${randomUUID()}.jpg`;
    writeFileSync(path.join(this.cameraCaptureDirectory, fileName), image, { flag: 'wx', mode: 0o600 });
    this.lastCameraCaptureAt.set(attemptId, now);
    return fileName;
  }

  ensureCameraCaptureDirectory(): void {
    mkdirSync(this.cameraCaptureDirectory, { recursive: true, mode: 0o700 });
  }

  private findAttempt(attemptId: string): DemoAttempt {
    const attempt = this.data.attempts.find(({ id }) => id === attemptId);
    if (!attempt) throw new Error('Exam attempt not found.');
    return attempt;
  }

  private findExam(examId: string) {
    const exam = DEMO_EXAMS.find(({ id }) => id === examId);
    if (!exam) throw new Error('Exam not found.');
    return exam;
  }

  private persist(): void {
    const temporaryPath = `${this.filePath}.${process.pid}.tmp`;
    writeFileSync(temporaryPath, JSON.stringify(this.data, null, 2), 'utf8');
    renameSync(temporaryPath, this.filePath);
  }
}
