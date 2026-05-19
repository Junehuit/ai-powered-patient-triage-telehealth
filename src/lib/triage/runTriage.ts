import { TriageModel } from "@prisma/client";
import { runMockTriage } from "@/lib/triage/mock";
import { runOpenAITriage } from "@/lib/triage/openai";
import type { IntakeResponses, TriageOutput } from "@/lib/triage/schema";

export type TriageRunResult = TriageOutput & { model: TriageModel };

export async function runTriage(
  responses: IntakeResponses,
): Promise<TriageRunResult> {
  const openaiResult = await runOpenAITriage(responses);
  if (openaiResult) {
    return { ...openaiResult, model: TriageModel.openai };
  }

  return { ...runMockTriage(responses), model: TriageModel.mock };
}
