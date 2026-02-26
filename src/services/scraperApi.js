import { get } from "react-hook-form";
import { baseApi } from "../config/baseApi";

export const scraperApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getScraperInfo: builder.query({
      query: () => `/scraper/state`,
      providesTags: [{ type: "scraper", id: "LIST" }],
    }),

    updateNightlyScraping: builder.mutation({
      query: (enabled) => ({
        url: `/scraper/nightly`,
        method: "POST",
        body: { nightlyEnabled: enabled },
      }),
      invalidatesTags: [{ type: "scraper", id: "LIST" }],
    }),
    
    runScraper: builder.mutation({
      query: (data) => ({
        url: `/scraper/run`,
        method: "POST",
        body: data
      }),
      invalidatesTags: [{ type: "scraper", id: "LIST" }],
    }),

    getStatus: builder.query({
      query: () => `/scraper/status`,
      providesTags: [{ type: "scraper", id: "LIST" }],
    }),

  }),
  overrideExisting: false,
});

export const {
  useGetScraperInfoQuery,
  useGetStatusQuery,
  useUpdateNightlyScrapingMutation,
  useRunScraperMutation
} = scraperApi;
