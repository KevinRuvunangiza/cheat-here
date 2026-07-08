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
    const classifier = (await PipelineSingleton.getInstance((progress) => {
      self.postMessage({ status: "progress", data: progress });
    })) as unknown as TextClassifier;

    const wholeTextScores = await classifier(text, { top_k: 2 });
    const wholeTextScore = getAiPercentage(wholeTextScores);

    const sentences = splitIntoSentences(text);
    const sentenceScores: SentenceScore[] = [];

    if (sentences.length > 0) {
      let sentenceOutputs: Array<Array<ClassificationResult>> = [];

      try {
        const batchOutput = await classifier(sentences, { top_k: 2 });
        if (Array.isArray(batchOutput) && batchOutput.length === sentences.length) {
          sentenceOutputs = batchOutput;
        } else {
          throw new Error("Batch output was not usable");
        }
      } catch {
        for (const sentence of sentences) {
          const sentenceOutput = await classifier(sentence, { top_k: 2 });
          sentenceOutputs.push(sentenceOutput);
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
  } catch {
    self.postMessage({ status: "error", error: "Failed to process text" });
  }
});