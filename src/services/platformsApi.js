import { baseApi } from "../config/baseApi";

export const platformsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPlatforms: builder.query({
      query: () => `/platforms`,
      providesTags: [{ type: "Platforms", id: "LIST" }],
    }),

    updatePlatform: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/platforms/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: [{ type: "Platforms", id: "LIST" }],
    }),

    deletePlatform: builder.mutation({
      query: (id) => ({
        url: `/platforms/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Platforms", id: "LIST" }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetPlatformsQuery,
  useUpdatePlatformMutation,
  useDeletePlatformMutation,
} = platformsApi;