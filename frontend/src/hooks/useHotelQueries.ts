import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, ApiError } from "../lib/api";
import type {
  ApiResponse,
  ContactMessage,
  Reservation,
  Room,
  User,
} from "../types/hotel";
import type {
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../lib/schemas";

export const hotelKeys = {
  all: ["hotel"] as const,
  rooms: () => [...hotelKeys.all, "rooms"] as const,
  room: (id: string) => [...hotelKeys.all, "rooms", id] as const,
  reservations: (userId?: string) =>
    [...hotelKeys.all, "reservations", userId ?? "all"] as const,
  users: () => [...hotelKeys.all, "users"] as const,
  user: (id: string) => [...hotelKeys.all, "users", id] as const,
  messages: () => [...hotelKeys.all, "messages"] as const,
  unreadCount: () => [...hotelKeys.all, "messages", "unread"] as const,
};

export function useCurrentUser() {
  return useQuery<User | null, ApiError>({
    queryKey: [...hotelKeys.all, "me"],
    queryFn: async () => {
      try {
        const res = await apiRequest<ApiResponse<User>>("/users/me");
        return res.data ?? res.user ?? null;
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 404)
        ) {
          return null;
        }
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: LoginInput) =>
      apiRequest<ApiResponse<User>>("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hotelKeys.all });
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RegisterInput) =>
      apiRequest<ApiResponse<User>>("/users", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hotelKeys.all });
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest<void>("/auth/logout", { method: "POST" }),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      data,
    }: {
      userId: string;
      data: UpdateProfileInput;
    }) =>
      apiRequest<ApiResponse<User>>(`/users/${userId}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    onSuccess: async (_res, { userId }) => {
      await queryClient.invalidateQueries({ queryKey: hotelKeys.user(userId) });
      await queryClient.invalidateQueries({ queryKey: [...hotelKeys.all, "me"] });
    },
  });
}

export function useRoomsQuery() {
  return useQuery({
    queryKey: hotelKeys.rooms(),
    queryFn: async () => {
      const res = await apiRequest<ApiResponse<Room[]>>("/rooms");
      return res.data ?? [];
    },
  });
}

export function useRoomQuery(roomId: string) {
  return useQuery({
    queryKey: hotelKeys.room(roomId),
    queryFn: async () => {
      const res = await apiRequest<ApiResponse<Room>>(`/rooms/${roomId}`);
      return res.data;
    },
    enabled: Boolean(roomId),
  });
}

export function useRateRoomMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      roomId,
      value,
      userId,
    }: {
      roomId: string;
      value: number;
      userId: string;
    }) =>
      apiRequest<ApiResponse<Room>>(`/rooms/${roomId}`, {
        method: "PUT",
        body: JSON.stringify({ ratings: { value, userId } }),
      }),
    onSuccess: async (_res, { roomId }) => {
      await queryClient.invalidateQueries({ queryKey: hotelKeys.room(roomId) });
      await queryClient.invalidateQueries({ queryKey: hotelKeys.rooms() });
    },
  });
}

export function useReservationsQuery(userId?: string) {
  return useQuery({
    queryKey: hotelKeys.reservations(userId),
    queryFn: async () => {
      const query = userId
        ? `/reservations?filter[userId]=${encodeURIComponent(userId)}&sort[createdAt]=desc`
        : "/reservations";
      const res = await apiRequest<ApiResponse<Reservation[]>>(query);
      return res.data ?? [];
    },
  });
}

export function useCreateReservationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      arrival_date: string;
      departure_date: string;
      roomNumber: string;
      price: number;
    }) =>
      apiRequest<ApiResponse<Reservation>>("/reservations", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["hotel", "reservations"],
      });
    },
  });
}

export function useStaffAdminData(enabled: boolean) {
  const usersQuery = useQuery({
    queryKey: hotelKeys.users(),
    queryFn: async () => {
      const res = await apiRequest<ApiResponse<User[]>>("/users");
      return res.data ?? [];
    },
    enabled,
  });

  const reservationsQuery = useQuery({
    queryKey: hotelKeys.reservations(),
    queryFn: async () => {
      const res = await apiRequest<ApiResponse<Reservation[]>>("/reservations");
      return res.data ?? [];
    },
    enabled,
  });

  const messagesQuery = useQuery({
    queryKey: hotelKeys.messages(),
    queryFn: async () => {
      const res = await apiRequest<ApiResponse<ContactMessage[]>>("/messages");
      return res.data ?? [];
    },
    enabled,
  });

  const unreadQuery = useQuery({
    queryKey: hotelKeys.unreadCount(),
    queryFn: async () => {
      const res = await apiRequest<ApiResponse<number>>("/messages/unread");
      return typeof res.data === "number" ? res.data : 0;
    },
    enabled,
  });

  return { usersQuery, reservationsQuery, messagesQuery, unreadQuery };
}

export function useToggleMessageReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (messageIds: string[]) =>
      apiRequest("/messages/unread", {
        method: "POST",
        body: JSON.stringify({ messageIds }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hotelKeys.messages() });
      await queryClient.invalidateQueries({ queryKey: hotelKeys.unreadCount() });
    },
  });
}