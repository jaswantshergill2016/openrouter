import { Cookie, Elysia } from "elysia";
import { AuthModel } from "./models";
import { AuthService } from "./service";
import { jwtConfig, verifyAuthCookie } from "../../middleware/auth";

export const app = new Elysia({ prefix: "auth" })
  .use(jwtConfig)
  .post(
    "/sign-up",
    async ({ body, status }) => {
      try {
        const userId = await AuthService.signup(body.email, body.password);
        return {
          id: userId,
        };
      } catch (e) {
        console.log(e);
        return status(400, {
          message: "Error while signing up",
        });
      }
    },
    {
      body: AuthModel.signupSchema,
      response: {
        200: AuthModel.signupResponseSchema,
        400: AuthModel.signupFailedResponseSchema,
      },
    },
  )
  .post(
    "/sign-in",
    async ({ jwt, body, status, cookie: { auth } }) => {
      const { correctCredentials, userId } = await AuthService.signin(
        body.email,
        body.password,
      );
      if (correctCredentials && userId) {
        const token = await jwt.sign({ userId });
        if (!auth) {
          auth = new Cookie("auth", {});
        }

        auth.set({
          value: token,
          httpOnly: true,
          maxAge: 7 * 86400,
        });

        return {
          message: "Signed in successfully",
        };
      } else {
        return status(403, {
          message: "Incorrect credentials",
        });
      }
    },
    {
      body: AuthModel.signinSchema,
      response: {
        200: AuthModel.signinResponseSchema,
        403: AuthModel.signinFailureSchema,
      },
    },
  )
  .resolve(async ({ cookie: { auth }, status, jwt }) => {
    const result = await verifyAuthCookie(auth, jwt);
    if (!result) return status(401);
    return result;
  })
  .get(
    "/profile",
    async ({ userId, status }) => {
      const userData = await AuthService.getUserDetails(Number(userId));
      if (!userData) {
        return status(400, {
          message: "Error while fetching user details",
        });
      }
      return userData;
    },
    {
      response: {
        200: AuthModel.profileResponseSchema,
        400: AuthModel.profileResponseErrorSchema,
      },
    },
  );
