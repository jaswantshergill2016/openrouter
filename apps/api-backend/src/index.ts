import bearer from "@elysiajs/bearer";
import { prisma } from "db";
import { Elysia, t } from "elysia";
import { Conversation } from "./types";
import { Gemini } from "./llms/Gemini";
import { OpenAi } from "./llms/Openai";
import { Claude } from "./llms/Claude";
import { LlmResponse } from "./llms/Base";

const app = new Elysia()
.use(bearer())
.post("/api/v1/chat/completions", async ({ status, bearer: apiKey, body }) => {
  const model = body.model;
  const [_companyName, providerModelName] = model.split("/");

  let apiKeyDb;
  try {
    apiKeyDb = await prisma.apiKey.findFirst({
      where: {
        apiKey,
        disabled: false,
        deleted: false
      },
      select: {
        user: true
      }
    });
  } catch (e) {
    console.error("Failed to look up API key:", e);
    return status(500, {
      message: "Internal server error while validating API key"
    });
  }

  if (!apiKeyDb) {
    return status(403, {
      message: "Invalid api key"
    })
  }

  if (apiKeyDb?.user.credits <= 0) {
    return status(403, {
      message: "You dont have enough credits in your db"
    })
  }

  let modelDb;
  try {
    modelDb = await prisma.model.findFirst({
      where: {
        slug: model
      }
    });
  } catch (e) {
    console.error("Failed to look up model:", e);
    return status(500, {
      message: "Internal server error while looking up model"
    });
  }

  if (!modelDb) {
    return status(403, {
      message: "This is an invalid model we dont support"
    })
  }

  let providers;
  try {
    providers = await prisma.modelProviderMapping.findMany({
      where: {
        modelId: modelDb.id
      },
      include: {
        provider: true
      }
    });
  } catch (e) {
    console.error("Failed to look up providers:", e);
    return status(500, {
      message: "Internal server error while looking up providers"
    });
  }

  if (providers.length === 0) {
    return status(404, {
      message: "No provider found for this model"
    });
  }

  const provider = providers[Math.floor(Math.random() * providers.length)];

  let response: LlmResponse | null = null;
  try {
    if (provider.provider.name === "Google API") {
      response = await Gemini.chat(providerModelName, body.messages);
    }

    if (provider.provider.name === "Google Vertex") {
      response = await Gemini.chat(providerModelName, body.messages);
    }

    if (provider.provider.name === "OpenAI") {
      response = await OpenAi.chat(providerModelName, body.messages);
    }

    if (provider.provider.name === "Claude API") {
      response = await Claude.chat(providerModelName, body.messages);
    }
  } catch (e) {
    console.error(`LLM call to provider "${provider.provider.name}" failed:`, e);
    return status(502, {
      message: "Upstream LLM provider request failed"
    });
  }

  if (!response) {
    return status(404, {
      message: "No provider found for this model"
    }) 
  }

  const creditsUsed = (response.inputTokensConsumed * provider.inputTokenCost + response.outputTokensConsumed * provider.outputTokenCost) / 10;

  try {
    await prisma.user.update({
      where: {
        id: apiKeyDb.user.id
      },
      data: {
        credits: {
          decrement: creditsUsed
        }
      }
    });
  } catch (e) {
    console.error("Failed to deduct user credits:", e);
  }

  try {
    await prisma.apiKey.update({
      where: {
        apiKey: apiKey
      }, 
      data: {
        creditsConsumed: {
          increment: creditsUsed
        }
      }
    });
  } catch (e) {
    console.error("Failed to update API key credits consumed:", e);
  }

  return response;
}, {
  body: Conversation
}).listen(4000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
