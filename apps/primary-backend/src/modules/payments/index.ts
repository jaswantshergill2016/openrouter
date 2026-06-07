import Elysia from "elysia";
import { PaymentsModel } from "./models";
import { PaymentsService } from "./service";
import { jwtConfig, verifyAuthCookie } from "../../middleware/auth";

export const app = new Elysia({ prefix: "payments" })
  .use(jwtConfig)
  .resolve(async ({ cookie: { auth }, status, jwt }) => {
    const result = await verifyAuthCookie(auth, jwt);
    if (!result) return status(401);
    return result;
  })
  .post(
    "/onramp",
    async ({ userId, status }) => {
      try {
        const credits = await PaymentsService.onramp(Number(userId));
        return {
          message: "Onramp successful" as const,
          credits,
        };
      } catch (e) {
        return status(411, {
          message: "Onramp failed" as const,
        });
      }
    },
    {
      response: {
        200: PaymentsModel.onrampResponseSchema,
        411: PaymentsModel.onrampFailedResponseSchema,
      },
    },
  );
