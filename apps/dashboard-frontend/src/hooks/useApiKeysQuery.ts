import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { throwIfError } from "@/lib/api";

export function useApiKeysQuery() {
  const elysiaClient = useElysiaClient();

  return useQuery({
    queryKey: ["api-keys"],
    queryFn: async () => {
      const response = await elysiaClient["api-keys"].get();
      throwIfError(response, "Failed to fetch API keys");
      return response.data;
    },
  });
}
