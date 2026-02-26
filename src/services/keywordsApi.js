import { baseApi } from "../config/baseApi";

export const keywordsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getKeywords: builder.query({
      query: () => `/keywords`,
      providesTags: [{ type: "Keywords", id: "LIST" }],
    }),

    addKeyword: builder.mutation({
      query: (newKeyword) => ({
        url: `/keywords`,
        method: "POST",
        body: newKeyword,
      }),
      invalidatesTags: [{ type: "Keywords", id: "LIST" }],
    }),

    updateKeyword: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/keywords/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: [{ type: "Keywords", id: "LIST" }],
    }),

    deleteKeyword: builder.mutation({
      query: (id) => ({
        url: `/keywords/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Keywords", id: "LIST" }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetKeywordsQuery,
  useAddKeywordMutation,
  useUpdateKeywordMutation,
  useDeleteKeywordMutation,
} = keywordsApi;
