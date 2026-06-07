/**
 * Extracts and throws an error from an Elysia Eden response.
 * Use in mutation/query functions to handle API error responses consistently.
 */
export function throwIfError(
  response: { error: unknown; data: unknown },
  fallbackMessage: string,
): asserts response is {
  error: null;
  data: NonNullable<typeof response.data>;
} {
  if (response.error) {
    const errValue = response.error as { value?: { message?: string } };
    throw new Error(errValue?.value?.message || fallbackMessage);
  }
}
