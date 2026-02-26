import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
    prepareHeaders: (headers) => {
      const apiKey = import.meta.env.VITE_INTERNAL_API_KEY;
      const bearerToken = import.meta.env.VITE_BEARER_TOKEN;

      if (apiKey) {
        headers.set("x-api-key", apiKey);
      }
      if (bearerToken) {
        headers.set("authorization", `Bearer ${bearerToken}`);
      }
      return headers;
    },
  }),
  refetchOnMountOrArgChange: import.meta.env.TEST === "true",
  endpoints: () => ({}),
  tagTypes: ["Keywords", "SocialPages", "Job", "Sources", "Health"],
});
