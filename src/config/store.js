import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./baseApi";

const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: import.meta.env.DEV,
    }).concat(baseApi.middleware),
  devTools: import.meta.env.DEV,
});

export default store;
