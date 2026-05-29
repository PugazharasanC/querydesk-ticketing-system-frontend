import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "../api/authApi";
import { ticketApi } from "../api/ticketApi";
import { userTeamApi } from "../api/userTeamApi";
import { profileApi } from "../api/profileApi";
import { notificationApi } from "../api/notificationApi";
import authReducer from "./authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [ticketApi.reducerPath]: ticketApi.reducer,
    [userTeamApi.reducerPath]: userTeamApi.reducer,
    [profileApi.reducerPath]: profileApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(ticketApi.middleware)
      .concat(userTeamApi.middleware)
      .concat(profileApi.middleware)
      .concat(notificationApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
