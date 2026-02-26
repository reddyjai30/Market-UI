import { baseApi } from "../config/baseApi";

export const socialPagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET all social pages
    getSocialPages: builder.query({
      query: () => `/social-pages`,
      providesTags: [{ type: "SocialPages", id: "LIST" }],
    }),

    // GET social page by ID
    getSocialPageById: builder.query({
      query: (id) => `/social-pages/${id}`,
      providesTags: (result, error, id) => [{ type: "SocialPages", id }],
    }),

    // POST / create new social page
    addSocialPage: builder.mutation({
      query: (newPage) => ({
        url: `/social-pages`,
        method: "POST",
        body: newPage,
      }),
      invalidatesTags: [{ type: "SocialPages", id: "LIST" }],
    }),

    // PUT / update social page
    updateSocialPage: builder.mutation({
      query: ({ id, ...updatedPage }) => ({
        url: `/social-pages/${id}`,
        method: "PUT",
        body: updatedPage,
      }),
      invalidatesTags: [{ type: "SocialPages", id: "LIST" }],
    }),

    // DELETE social page
    deleteSocialPage: builder.mutation({
      query: (id) => ({
        url: `/social-pages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "SocialPages", id: "LIST" }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetSocialPagesQuery,
  useGetSocialPageByIdQuery,
  useAddSocialPageMutation,
  useUpdateSocialPageMutation,
  useDeleteSocialPageMutation,
} = socialPagesApi;
