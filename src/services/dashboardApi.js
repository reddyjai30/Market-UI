import { get } from "react-hook-form";
import { baseApi } from "../config/baseApi";

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSummary: builder.query({
      query: () => `/dashboard/summary?nDays=7`,
      providesTags: [{ type: "dashboard", id: "LIST" }],
    }),

    getScrapingActivity: builder.query({
      query: () => `/dashboard/scraping-activity?nDays=70`,
      providesTags: [{ type: "dashboard", id: "LIST" }],
    }),

    getPostByPlatform: builder.query({
      query: () => `/dashboard/posts-by-platform?nDays=70`,
      providesTags: [{ type: "dashboard", id: "LIST" }],
    }),

    getTrendingTopics: builder.query({
      query: () => `/dashboard/trending-topics?nDays=70`,
      providesTags: [{ type: "dashboard", id: "LIST" }],
    }),

    getCategorySignals: builder.query({
      query: () => `/dashboard/category-signals?nDays=70`,
      providesTags: [{ type: "dashboard", id: "LIST" }],
    })
  }),
  overrideExisting: false,
});

export const {
  useGetSummaryQuery,
  useGetScrapingActivityQuery,
  useGetPostByPlatformQuery,
  useGetTrendingTopicsQuery,
  useGetCategorySignalsQuery
} = dashboardApi;
