import { env, pipeline } from "@huggingface/transformers";

env.allowLocalModels = false;
env.useBrowserCache = true;

type ProgressCallback = (progress: unknown) => void;

type WorkerMessage = {
  text: string;
};

type ClassificationResult = {
  label?: string;
  score?: number;
};

type SentenceScore = {
  sentence: string;
  aiScore: number;
};

type TextClassifier = {
  (text: string, options?: { top_k: number }): Promise<Array<ClassificationResult>>;
  (text: string[], options?: { top_k: number }): Promise<Array<Array<ClassificationResult>>>;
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

function splitIntoSentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((fragment) => fragment.trim())
    .filter((fragment) => fragment.length > 0);
}

function getAiPercentage(scores: Array<ClassificationResult>) {
  const normalizeLabel = (label?: string) => label?.trim().toLowerCase() ?? "";

  const aiEntry = scores.find((item) => {
    const label = normalizeLabel(item.label);
    return label.includes("ai") || label.includes("fake") || label.includes("label_1") || label === "1";
  });

  const humanEntry = scores.find((item) => {
    const label = normalizeLabel(item.label);
    return label.includes("human") || label.includes("real") || label.includes("label_0") || label === "0";
  });

  const aiPercentage = Math.max(0, Math.min(100, Math.round((aiEntry?.score ?? 0) * 100)));
  const humanPercentage = Math.max(0, Math.min(100, Math.round((humanEntry?.score ?? 0) * 100)));

  return { aiPercentage, humanPercentage };
}

self.addEventListener("message", async (event: MessageEvent<WorkerMessage>) => {
  const { text } = event.data;

  try {
    const safeText = text.slice(0, 15000);
    const classifier = (await PipelineSingleton.getInstance((progress) => {
      self.postMessage({ status: "progress", data: progress });
    })) as unknown as TextClassifier;

    const wholeTextScores = await classifier(safeText, { top_k: 2 });
    const wholeTextScore = getAiPercentage(wholeTextScores);

    const sentences = splitIntoSentences(safeText).slice(0, 100);
    const sentenceScores: SentenceScore[] = [];

    if (sentences.length > 0) {
      let sentenceOutputs: Array<Array<ClassificationResult>> = [];
      const BATCH_SIZE = 50;

      for (let i = 0; i < sentences.length; i += BATCH_SIZE) {
        const batch = sentences.slice(i, i + BATCH_SIZE);
        try {
          const batchOut = (await classifier(batch, { top_k: 2 })) as Array<Array<ClassificationResult>>;
          if (Array.isArray(batchOut) && batchOut.length === batch.length) {
            sentenceOutputs.push(...batchOut);
          } else {
            throw new Error("Batch size mismatch");
          }
        } catch {
          for (const sentence of batch) {
            const singleOut = (await classifier(sentence, { top_k: 2 })) as Array<ClassificationResult>;
            sentenceOutputs.push(singleOut);
          }
        }
      }

      for (const [index, sentence] of sentences.entries()) {
        const sentenceOutput = sentenceOutputs[index] ?? [];
        const sentenceScore = getAiPercentage(sentenceOutput);
        sentenceScores.push({ sentence, aiScore: sentenceScore.aiPercentage });
      }
    }

    self.postMessage({
      status: "complete",
      output: wholeTextScores,
      overallAiPercentage: wholeTextScore.aiPercentage,
      sentenceScores,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to process text";
    self.postMessage({ status: "error", error: message });
  }
});