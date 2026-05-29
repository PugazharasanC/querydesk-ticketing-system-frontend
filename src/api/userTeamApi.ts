import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";

export type Role = "CUSTOMER" | "AGENT" | "MANAGER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamId?: string;
  enabled: boolean;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  managerId?: string;
  managerName?: string;
  memberIds: string[];
  memberNames: string[];
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PagedUsers {
  content: User[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface UpdateUserRequest {
  name?: string;
  role?: Role;
  enabled?: boolean;
  teamId?: string;
}

export interface CreateTeamRequest {
  name: string;
  description?: string;
  managerId?: string;
}

export const userTeamApi = createApi({
  reducerPath: "userTeamApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["User", "Team"],
  endpoints: (builder) => ({
    // Users
    getUsers: builder.query<PagedUsers, { page?: number; size?: number }>({
      query: ({ page = 0, size = 20 } = {}) =>
        `/api/users?page=${page}&size=${size}`,
      providesTags: ["User"],
    }),
    getUserById: builder.query<User, string>({
      query: (id) => `/api/users/${id}`,
      providesTags: (_r, _e, id) => [{ type: "User", id }],
    }),
    getMe: builder.query<User, void>({
      query: () => "/api/users/me",
      providesTags: ["User"],
    }),
    updateUser: builder.mutation<User, { id: string; body: UpdateUserRequest }>(
      {
        query: ({ id, body }) => ({
          url: `/api/users/${id}`,
          method: "PATCH",
          body,
        }),
        invalidatesTags: ["User"],
      },
    ),
    toggleUserStatus: builder.mutation<User, string>({
      query: (id) => ({
        url: `/api/users/${id}/toggle-status`,
        method: "PATCH",
      }),
      invalidatesTags: ["User"],
    }),
    deleteUser: builder.mutation<void, string>({
      query: (id) => ({ url: `/api/users/${id}`, method: "DELETE" }),
      invalidatesTags: ["User"],
    }),

    // Teams
    getTeams: builder.query<Team[], void>({
      query: () => "/api/teams",
      providesTags: ["Team"],
    }),
    getTeamById: builder.query<Team, string>({
      query: (id) => `/api/teams/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Team", id }],
    }),
    createTeam: builder.mutation<Team, CreateTeamRequest>({
      query: (body) => ({ url: "/api/teams", method: "POST", body }),
      invalidatesTags: ["Team"],
    }),
    updateTeam: builder.mutation<Team, { id: string; body: CreateTeamRequest }>(
      {
        query: ({ id, body }) => ({
          url: `/api/teams/${id}`,
          method: "PATCH",
          body,
        }),
        invalidatesTags: ["Team"],
      },
    ),
    addTeamMember: builder.mutation<Team, { teamId: string; userId: string }>({
      query: ({ teamId, userId }) => ({
        url: `/api/teams/${teamId}/members`,
        method: "POST",
        body: { userId },
      }),
      invalidatesTags: ["Team", "User"],
    }),
    removeTeamMember: builder.mutation<
      Team,
      { teamId: string; userId: string }
    >({
      query: ({ teamId, userId }) => ({
        url: `/api/teams/${teamId}/members/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Team", "User"],
    }),
    deleteTeam: builder.mutation<void, string>({
      query: (id) => ({ url: `/api/teams/${id}`, method: "DELETE" }),
      invalidatesTags: ["Team"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useGetMeQuery,
  useUpdateUserMutation,
  useToggleUserStatusMutation,
  useDeleteUserMutation,
  useGetTeamsQuery,
  useGetTeamByIdQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useAddTeamMemberMutation,
  useRemoveTeamMemberMutation,
  useDeleteTeamMutation,
} = userTeamApi;
