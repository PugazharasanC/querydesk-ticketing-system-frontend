import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";

export interface AppNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  ticketId?: string;
  read: boolean;
  createdAt: string;
}

export interface PagedNotifications {
  content: AppNotification[];
  totalElements: number;
  totalPages: number;
  number: number;
}

export const notificationApi = createApi({
  reducerPath: "notificationApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Notification"],
  endpoints: (builder) => ({
    getNotifications: builder.query<
      PagedNotifications,
      { page?: number; size?: number }
    >({
      query: ({ page = 0, size = 20 } = {}) =>
        `/api/notifications?page=${page}&size=${size}`,
      providesTags: ["Notification"],
    }),
    getUnread: builder.query<AppNotification[], void>({
      query: () => "/api/notifications/unread",
      providesTags: ["Notification"],
    }),
    getUnreadCount: builder.query<{ count: number }, void>({
      query: () => "/api/notifications/unread/count",
      providesTags: ["Notification"],
    }),
    markAsRead: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/notifications/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notification"],
    }),
    markAllAsRead: builder.mutation<void, void>({
      query: () => ({ url: "/api/notifications/read-all", method: "PATCH" }),
      invalidatesTags: ["Notification"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} = notificationApi;
