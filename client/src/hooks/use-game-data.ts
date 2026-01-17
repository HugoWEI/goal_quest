import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type User, type InsertUser, type CreateGoalRequest, type CompleteGoalRequest } from "@shared/schema";


// === USERS ===
export function useUsers() {
  return useQuery({
    queryKey: [api.users.list.path],
    queryFn: async () => {
      const res = await fetch(api.users.list.path);
      if (!res.ok) throw new Error("Failed to fetch users");
      return api.users.list.responses[200].parse(await res.json());
    },
  });
}

export function useUser(id: number) {
  return useQuery({
    queryKey: [api.users.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.users.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch user");
      return api.users.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// Update User
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertUser> }) => {
      // Direct fetch since we added the route manually and it might not be in shared/routes yet or typed perfectly
      const res = await fetch(api.users.update.path.replace(":id", id.toString()), {
        method: api.users.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to update user: ${res.status} ${text}`);
      }

      return await res.json() as User;
    },
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: [api.users.get.path, updatedUser.id] });
      queryClient.invalidateQueries({ queryKey: [api.users.list.path] });
    },
  });
}

// === GOALS ===
export function useGoals(userId?: number) {
  return useQuery({
    queryKey: [api.goals.list.path, userId],
    queryFn: async () => {
      const url = userId
        ? `${api.goals.list.path}?userId=${userId}`
        : api.goals.list.path;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch goals");
      return api.goals.list.responses[200].parse(await res.json());
    },
    enabled: !!userId,
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateGoalRequest) => {
      const res = await fetch(api.goals.create.path, {
        method: api.goals.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = api.goals.create.responses[400].parse(await res.json());
          throw new Error(err.message);
        }
        throw new Error("Failed to create goal");
      }
      return api.goals.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.goals.list.path, variables.userId] });
    },
  });
}

export function useCompleteGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: CompleteGoalRequest }) => {
      const url = buildUrl(api.goals.complete.path, { id });
      const res = await fetch(url, {
        method: api.goals.complete.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to complete goal");
      return api.goals.complete.responses[200].parse(await res.json());
    },
    onSuccess: (updatedGoal) => {
      queryClient.invalidateQueries({ queryKey: [api.goals.list.path, updatedGoal.userId] });
      queryClient.invalidateQueries({ queryKey: [api.users.list.path] }); // Update scores
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] }); // Update global stats
    },
  });
}

// === STATS ===
export function useStats() {
  return useQuery({
    queryKey: [api.stats.get.path],
    queryFn: async () => {
      const res = await fetch(api.stats.get.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.stats.get.responses[200].parse(await res.json());
    },
    refetchInterval: 5000, // Refresh stats periodically
  });
}
