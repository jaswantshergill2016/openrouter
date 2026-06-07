import { Messages } from "../types";
import { BaseLlm, LlmResponse } from "./Base";
import { Claude } from "./Claude";
import { Gemini } from "./Gemini";
import { OpenAi } from "./OpenAi";

type LlmProvider = typeof BaseLlm;

const providerMap: Record<string, LlmProvider> = {
  "Google API": Gemini,
  "Google Vertex": Gemini,
  OpenAI: OpenAi,
  "Claude API": Claude,
};

export function getLlmForProvider(
  providerName: string,
): LlmProvider | undefined {
  return providerMap[providerName];
}
