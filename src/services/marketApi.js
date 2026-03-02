import { baseApi } from "../config/baseApi";

const compact = (value) => {
  const entries = Object.entries(value || {}).filter(([, v]) => {
    if (Array.isArray(v)) return v.length > 0;
    return v !== undefined && v !== null && v !== "";
  });
  return Object.fromEntries(entries);
};

const withQuery = (path, params = {}) => {
  const clean = compact(params);
  const search = new URLSearchParams();

  Object.entries(clean).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => search.append(key, String(item)));
      return;
    }
    search.append(key, String(value));
  });

  const query = search.toString();
  return query ? `${path}?${query}` : path;
};

export const marketApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReady: builder.query({
      query: () => "/ready",
      providesTags: [{ type: "Health", id: "READY" }],
    }),
    getHealth: builder.query({
      query: () => "/health",
      providesTags: [{ type: "Health", id: "HEALTH" }],
    }),
    getSourceControls: builder.query({
      query: () => "/admin/sources",
      providesTags: [{ type: "Sources", id: "CURRENT" }],
    }),
    updateSourceControls: builder.mutation({
      query: (payload) => ({
        url: "/admin/sources",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [{ type: "Sources", id: "CURRENT" }],
    }),
    createJob: builder.mutation({
      query: (payload) => ({
        url: "/jobs",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [{ type: "Job", id: "LIST" }],
    }),
    assistIdea: builder.mutation({
      query: (payload) => ({
        url: "/jobs/assist/idea",
        method: "POST",
        body: payload,
      }),
    }),
    retryJob: builder.mutation({
      query: ({ jobId, ...payload }) => ({
        url: `/jobs/${jobId}/retry`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (_, __, arg) => [{ type: "Job", id: arg.jobId }],
    }),
    getJobStatus: builder.query({
      query: (jobId) => `/jobs/${jobId}`,
      providesTags: (_, __, jobId) => [{ type: "Job", id: jobId }],
    }),
    getJobHistory: builder.query({
      query: (params = {}) => withQuery("/jobs", params),
      providesTags: [{ type: "Job", id: "LIST" }],
    }),
    getJobProgress: builder.query({
      query: (jobId) => `/jobs/${jobId}/progress`,
      providesTags: (_, __, jobId) => [{ type: "Job", id: `${jobId}-progress` }],
    }),
    getCompetitors: builder.query({
      query: ({ jobId, ...params }) => withQuery(`/jobs/${jobId}/competitors`, params),
      providesTags: (_, __, arg) => [{ type: "Job", id: `${arg.jobId}-competitors` }],
    }),
    getSocial: builder.query({
      query: ({ jobId, ...params }) => withQuery(`/jobs/${jobId}/social`, params),
      providesTags: (_, __, arg) => [{ type: "Job", id: `${arg.jobId}-social` }],
    }),
    getInsights: builder.query({
      query: (jobId) => `/jobs/${jobId}/insights`,
      providesTags: (_, __, jobId) => [{ type: "Job", id: `${jobId}-insights` }],
    }),
    getTrends: builder.query({
      query: (jobId) => `/jobs/${jobId}/trends`,
      providesTags: (_, __, jobId) => [{ type: "Job", id: `${jobId}-trends` }],
    }),
    getSnapshots: builder.query({
      query: ({ jobId, ...params }) => withQuery(`/jobs/${jobId}/snapshots`, params),
      providesTags: (_, __, arg) => [{ type: "Job", id: `${arg.jobId}-snapshots` }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetReadyQuery,
  useGetHealthQuery,
  useGetSourceControlsQuery,
  useUpdateSourceControlsMutation,
  useCreateJobMutation,
  useAssistIdeaMutation,
  useRetryJobMutation,
  useGetJobStatusQuery,
  useGetJobHistoryQuery,
  useGetJobProgressQuery,
  useGetCompetitorsQuery,
  useGetSocialQuery,
  useGetInsightsQuery,
  useGetTrendsQuery,
  useGetSnapshotsQuery,
} = marketApi;
