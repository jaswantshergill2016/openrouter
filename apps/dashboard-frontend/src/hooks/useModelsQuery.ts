import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { throwIfError } from "@/lib/api";

export function useModelsQuery() {
  const elysiaClient = useElysiaClient();

  return useQuery({
    queryKey: ["models"],
    queryFn: async () => {
      const response = await elysiaClient.models.get();
      throwIfError(response, "Failed to fetch models");
      return response.data;
    },
  });
}
