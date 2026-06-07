import jwt from "@elysiajs/jwt";

export const jwtConfig = jwt({
  name: "jwt",
  secret: process.env.JWT_SECRET!,
});

export function verifyAuthCookie(
  auth: any,
  jwt: { verify: (token: string) => Promise<any> },
): Promise<{ userId: string } | null> {
  return (async () => {
    if (!auth) return null;

    const decoded = await jwt.verify(auth.value as string);
    if (!decoded || !decoded.userId) return null;

    return { userId: decoded.userId as string };
  })();
}
