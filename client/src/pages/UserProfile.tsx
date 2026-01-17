import { useRoute } from "wouter";
import { useUser, useGoals } from "@/hooks/use-game-data";
import { CreateGoalDialog } from "@/components/CreateGoalDialog";
import EditProfileDialog from "@/components/EditProfileDialog";
import { GoalCard } from "@/components/GoalCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";

export default function UserProfile() {
  const [match, params] = useRoute("/user/:id");
  const userId = parseInt(params?.id || "0");
  const { data: user, isLoading: userLoading } = useUser(userId);
  const { data: goals, isLoading: goalsLoading } = useGoals(userId);

  if (userLoading || goalsLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-32 w-full rounded-3xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (!user) return <div className="p-8 text-center font-bold text-muted-foreground">User not found</div>;

  const activeGoals = goals?.filter(g => !g.completed).sort((a, b) => {
    const now = new Date().getTime();
    const aDead = new Date(a.deadline).getTime();
    const bDead = new Date(b.deadline).getTime();

    const aUrgent = aDead - now > 0 && aDead - now < 24 * 60 * 60 * 1000;
    const bUrgent = bDead - now > 0 && bDead - now < 24 * 60 * 60 * 1000;

    if (aUrgent && !bUrgent) return -1;
    if (!aUrgent && bUrgent) return 1;

    return b.id - a.id; // Default to newest first
  }) || [];
  const completedGoals = goals?.filter(g => g.completed) || [];

  return (
    <div className="min-h-screen bg-muted/20 pb-24">
      {/* User Header */}
      <div
        className="relative overflow-hidden pt-12 pb-8 px-6 rounded-b-[3rem] shadow-xl"
        style={{
          background: `linear-gradient(135deg, ${user.color}20 0%, white 100%)`,
          borderColor: user.color
        }}
      >
        <div className="relative z-10 flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-24 h-24 rounded-full bg-white shadow-xl flex items-center justify-center text-5xl border-4 mb-4"
            style={{ borderColor: user.color }}
          >
            {user.avatar}
          </motion.div>
          <h1 className="text-3xl font-black text-foreground flex items-center gap-2">
            {user.name}
            <EditProfileDialog user={user} />
          </h1>
          <div className="mt-2 inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full border shadow-sm">
            <span className="text-2xl font-black text-primary">{user.score}</span>
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Points</span>
          </div>
        </div>

        {/* Background decorative blob */}
        <div
          className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: user.color }}
        />
      </div>

      <div className="p-6 max-w-lg mx-auto space-y-8">
        {/* Active Goals Section */}
        <section>
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span>🎯</span> Active Goals
            </h2>
            <span className="text-sm font-bold text-muted-foreground bg-white px-2 py-1 rounded-lg border">
              {activeGoals.length} remaining
            </span>
          </div>

          <div className="space-y-4">
            <AnimatePresence>
              {activeGoals.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center p-8 bg-white/50 rounded-3xl border border-dashed border-border"
                >
                  <p className="text-muted-foreground font-medium">No active goals yet!</p>
                  <p className="text-sm text-primary font-bold mt-1">Add one to get started ✨</p>
                </motion.div>
              ) : (
                activeGoals.map(goal => (
                  <motion.div
                    key={goal.id}
                    layoutId={`goal-${goal.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <GoalCard goal={goal} currentUserId={userId} />
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Completed Goals Section */}
        {completedGoals.length > 0 && (
          <section>
            <h2 className="text-xl font-bold mb-4 px-2 flex items-center gap-2 opacity-60">
              <span>🏆</span> Completed
            </h2>
            <div className="space-y-4 opacity-70 hover:opacity-100 transition-opacity">
              {completedGoals.map(goal => (
                <GoalCard key={goal.id} goal={goal} currentUserId={userId} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-24 right-6 z-40">
        <CreateGoalDialog userId={userId} />
      </div>
    </div>
  );
}
