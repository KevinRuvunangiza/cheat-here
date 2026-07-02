import { env, pipeline } from "@huggingface/transformers";

env.allowLocalModels = false;
env.useBrowserCache = true;

type ProgressCallback = (progress: unknown) => void;

type WorkerMessage = {
  text: string;
};

type TextClassifier = {
  (text: string, options?: { top_k: number }): Promise<Array<{ label?: string; score?: number }>>;
};

class PipelineSingleton {
  static task = "text-classification" as const;
  static model = "onnx-community/answerdotai-ModernBERT-base-ai-detector-ONNX";
  static instance: Awaited<ReturnType<typeof pipeline>> | null = null;

  static async getInstance(progressCallback: ProgressCallback) {
    if (this.instance === null) {
      this.instance = await pipeline(this.task, this.model, {
        progress_callback: progressCallback,
      });
    }
    return this.instance;
  }
}

self.addEventListener("message", async (event: MessageEvent<WorkerMessage>) => {
  const { text } = event.data;

  try {
    const classifier = (await PipelineSingleton.getInstance((progress) => {
      self.postMessage({ status: "progress", data: progress });
    })) as unknown as TextClassifier;

    const output = await classifier(text, { top_k: 2 });

    self.postMessage({
      status: "complete",
      output,
    });
  } catch {
    self.postMessage({ status: "error", error: "Failed to process text" });
  }
});