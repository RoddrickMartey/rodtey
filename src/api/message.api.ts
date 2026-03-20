import api from "./axios";
import type { ApiResponse, PaginatedResponse } from "../types/shared.types";
import type { Message } from "../types/message.types";

export const messageApi = {
  getConversations: () => api.get<ApiResponse<Message[]>>("/messages"),

  getConversation: (
    receiverId: string,
    params?: { page?: number; limit?: number },
  ) =>
    api.get<PaginatedResponse<Message>>(`/messages/${receiverId}`, { params }),

  getUnreadCount: () =>
    api.get<ApiResponse<{ count: number }>>("/messages/unread"),
};
