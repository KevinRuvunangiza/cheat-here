export interface WorkerProgressPayload {
  loaded?: number;
  total?: number;
}

export interface WorkerMessagePayload {
  status: "progress" | "complete" | "error";
  data?: WorkerProgressPayload;
  output?: Array<{ label?: string; score?: number }>;
  overallAiPercentage?: number;
  sentenceScores?: Array<{ sentence: string; aiScore: number }>;
  error?: string;
}

type Listener = (msg: WorkerMessagePayload) => void;

let _worker: Worker | null = null;
const _listeners = new Set<Listener>();

export const detectorWorker = {
  get(): Worker {
    if (!_worker) {
      _worker = new Worker(new URL("../worker.ts", import.meta.url), { type: "module" });
      _worker.addEventListener("message", (e: MessageEvent<WorkerMessagePayload>) => {
        _listeners.forEach((fn) => fn(e.data));
      });
      _worker.addEventListener("error", (err) => {
        const errorPayload: WorkerMessagePayload = {
          status: "error",
          error: err.message || "Worker error occurred",
        };
        _listeners.forEach((fn) => fn(errorPayload));
        this.reset();
      });
    }
    return _worker;
  },

  addListener(fn: Listener) {
    _listeners.add(fn);
  },

  removeListener(fn: Listener) {
    _listeners.delete(fn);
  },

  reset() {
    if (_worker) {
      _worker.terminate();
      _worker = null;
    }
  },
};
