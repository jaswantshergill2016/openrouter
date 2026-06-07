import { useQuery } from "@tanstack/react-query";
import { useElysiaClient } from "@/providers/Eden";
import { throwIfError } from "@/lib/api";

export function useUserProfileQuery() {
  const elysiaClient = useElysiaClient();

  return useQuery({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const response = await elysiaClient["auth"].profile.get();
      throwIfError(response, "Error while fetching user details");
      return response.data;
    },
  });
}
