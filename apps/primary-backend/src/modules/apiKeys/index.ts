import Elysia from "elysia";
import { ApiKeyModel } from "./models";
import { ApiKeyService } from "./service";
import { jwtConfig, verifyAuthCookie } from "../../middleware/auth";

export const app = new Elysia({ prefix: "api-keys" })
  .use(jwtConfig)
  .resolve(async ({ cookie: { auth }, status, jwt }) => {
    const result = await verifyAuthCookie(auth, jwt);
    if (!result) return status(401);
    return result;
  })
  .post(
    "/",
    async ({ userId, body }) => {
      const { apiKey, id } = await ApiKeyService.createApiKey(
        body.name,
        Number(userId),
      );
      return {
        id,
        apiKey,
      };
    },
    {
      body: ApiKeyModel.createApiKeySchema,
      response: {
        200: ApiKeyModel.createApiKeyReponse,
      },
    },
  )
  .get(
    "/",
    async ({ userId }) => {
      const apiKeys = await ApiKeyService.getApiKeys(Number(userId));
      return {
        apiKeys: apiKeys,
      };
    },
    {
      response: {
        200: ApiKeyModel.getApiKeysResponseSchema,
      },
    },
  )
  .put(
    "/",
    ({ body, userId, status }) => {
      try {
        ApiKeyService.updateApiKeyDisabled(
          Number(body.id),
          Number(userId),
          body.disabled,
        );
        return {
          message: "Updated api key successfully",
        };
      } catch (e) {
        return status(411, {
          message: "Updating api key unsuccessful",
        });
      }
    },
    {
      body: ApiKeyModel.updateApiKeySchema,
      response: {
        200: ApiKeyModel.updateApiKeyResponseSchema,
        411: ApiKeyModel.disableApiKeyResponseFailedSchema,
      },
    },
  )
  .delete(
    "/:id",
    async ({ params: { id }, userId, status }) => {
      try {
        await ApiKeyService.delete(Number(id), Number(userId));
        return {
          message: "Api key deleted successfully",
        };
      } catch (e) {
        return status(411, {
          message: "Api key deletetion failed",
        });
      }
    },
    {
      response: {
        200: ApiKeyModel.deleteApiKeyResponseSchema,
        411: ApiKeyModel.deleteApiKeyResponseFailedSchema,
      },
    },
  );
