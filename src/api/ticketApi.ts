import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";

export type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "ESCALATED"
  | "RESOLVED"
  | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type SlaStatus = "ON_TRACK" | "AT_RISK" | "BREACHED";

export interface AuditEntry {
  action: string;
  performedBy: string;
  performedByName: string;
  note: string;
  timestamp: string;
}

export interface EscalationEntry {
  level: number;
  escalatedBy: string;
  escalatedByName: string;
  reason: string;
  autoEscalated: boolean;
  escalatedAt: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;

  // Ownership
  createdBy: string;
  createdByName: string;

  // Assignment
  assignedTo?: string;
  assignedToName?: string;

  // Team
  teamId?: string;
  teamName?: string;

  // SLA
  slaDeadline?: string;
  slaBreached: boolean;
  slaBreachedAt?: string;
  slaStatus?: SlaStatus;
  slaRemainingMinutes?: number;

  // Escalation
  escalationLevel: number;
  escalatedAt?: string;
  escalationReason?: string;
  escalationHistory: EscalationEntry[];

  // Audit
  auditTrail: AuditEntry[];

  // Timestamps
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface Comment {
  id: string;
  ticketId: string;
  content: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  internalNote: boolean;
  createdAt: string;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface DashboardStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  escalated: number;
  closed: number;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
  teamId?: string;
}

export interface UpdateTicketRequest {
  title?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  teamId?: string;
  note?: string;
}

export interface AssignTicketRequest {
  agentId: string;
  note?: string;
}

export interface EscalateTicketRequest {
  reason: string;
}

export interface AddCommentRequest {
  content: string;
  internalNote?: boolean;
}

export interface SearchTicketsParams {
  page?: number;
  size?: number;
  search?: string;
  status?: TicketStatus | "";
  priority?: TicketPriority | "";
  assignedTo?: string;
}

export const ticketApi = createApi({
  reducerPath: "ticketApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Ticket", "Comment", "Stats"],
  endpoints: (builder) => ({
    getTickets: builder.query<
      PagedResponse<Ticket>,
      { page?: number; size?: number }
    >({
      query: ({ page = 0, size = 10 } = {}) =>
        `/api/tickets?page=${page}&size=${size}`,
      providesTags: ["Ticket"],
    }),
    searchTickets: builder.query<PagedResponse<Ticket>, SearchTicketsParams>({
      query: ({
        page = 0,
        size = 10,
        search,
        status,
        priority,
        assignedTo,
      }) => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("size", String(size));
        if (search) params.set("search", search);
        if (status) params.set("status", status);
        if (priority) params.set("priority", priority);
        if (assignedTo) params.set("assignedTo", assignedTo);
        return `/api/tickets/search?${params.toString()}`;
      },
      providesTags: ["Ticket"],
    }),
    getTicketById: builder.query<Ticket, string>({
      query: (id) => `/api/tickets/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Ticket", id }],
    }),
    createTicket: builder.mutation<Ticket, CreateTicketRequest>({
      query: (body) => ({ url: "/api/tickets", method: "POST", body }),
      invalidatesTags: ["Ticket", "Stats"],
    }),
    updateTicket: builder.mutation<
      Ticket,
      { id: string; body: UpdateTicketRequest }
    >({
      query: ({ id, body }) => ({
        url: `/api/tickets/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Ticket", id },
        "Ticket",
        "Stats",
      ],
    }),
    takeTicket: builder.mutation<Ticket, string>({
      query: (id) => ({ url: `/api/tickets/${id}/take`, method: "POST" }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Ticket", id },
        "Ticket",
        "Stats",
      ],
    }),
    assignTicket: builder.mutation<
      Ticket,
      { id: string; body: AssignTicketRequest }
    >({
      query: ({ id, body }) => ({
        url: `/api/tickets/${id}/assign`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Ticket", id },
        "Ticket",
        "Stats",
      ],
    }),
    escalateTicket: builder.mutation<
      Ticket,
      { id: string; body: EscalateTicketRequest }
    >({
      query: ({ id, body }) => ({
        url: `/api/tickets/${id}/escalate`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Ticket", id },
        "Ticket",
        "Stats",
      ],
    }),
    deleteTicket: builder.mutation<void, string>({
      query: (id) => ({ url: `/api/tickets/${id}`, method: "DELETE" }),
      invalidatesTags: ["Ticket", "Stats"],
    }),
    getDashboardStats: builder.query<DashboardStats, void>({
      query: () => "/api/tickets/stats",
      providesTags: ["Stats"],
    }),
    getComments: builder.query<Comment[], string>({
      query: (ticketId) => `/api/tickets/${ticketId}/comments`,
      providesTags: (_r, _e, id) => [{ type: "Comment", id }],
    }),
    addComment: builder.mutation<
      Comment,
      { ticketId: string; body: AddCommentRequest }
    >({
      query: ({ ticketId, body }) => ({
        url: `/api/tickets/${ticketId}/comments`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { ticketId }) => [
        { type: "Comment", id: ticketId },
      ],
    }),
  }),
});

export const {
  useGetTicketsQuery,
  useSearchTicketsQuery,
  useGetTicketByIdQuery,
  useCreateTicketMutation,
  useUpdateTicketMutation,
  useTakeTicketMutation,
  useAssignTicketMutation,
  useEscalateTicketMutation,
  useDeleteTicketMutation,
  useGetDashboardStatsQuery,
  useGetCommentsQuery,
  useAddCommentMutation,
} = ticketApi;
