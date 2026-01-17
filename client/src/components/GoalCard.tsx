import { useState } from "react";
import { type Goal, type User } from "@shared/schema";
import { useCompleteGoal, useUsers } from "@/hooks/use-game-data";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Check, HandHeart, Trophy, Star } from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface GoalCardProps {
  goal: Goal;
  currentUserId: number;
}

export function GoalCard({ goal, currentUserId }: GoalCardProps) {
  const completeGoal = useCompleteGoal();
  const { data: users } = useUsers();
  const { toast } = useToast();
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);

  const isCompleted = goal.completed;

  const handleComplete = async (helpedByUserId?: number) => {
    try {
      await completeGoal.mutateAsync({
        id: goal.id,
        data: { helpedByUserId },
      });

      // Confetti effect
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#FF69B4', '#87CEEB', '#FFD700', '#98FB98'],
        shapes: ['circle', 'square'],
      });

      if (helpedByUserId) {
        const helper = users?.find(u => u.id === helpedByUserId);
        toast({
          title: "Teamwork makes the dream work!",
          description: `You completed the goal with ${helper?.name}'s help!`,
        });
      } else {
        toast({
          title: "Goal Completed!",
          description: `You earned ${goal.points} points! Awesome job!`,
        });
      }
      setHelpDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not complete goal",
        variant: "destructive",
      });
    }
  };

  const difficultyColors = {
    Low: "bg-green-100 text-green-700 border-green-200",
    Medium: "bg-blue-100 text-blue-700 border-blue-200",
    High: "bg-purple-100 text-purple-700 border-purple-200",
  };

  // Calculate urgency
  const now = new Date();
  const deadline = new Date(goal.deadline);
  const diffTime = deadline.getTime() - now.getTime();
  const isUrgent = diffTime > 0 && diffTime < 24 * 60 * 60 * 1000 && !isCompleted;

  return (
    <div className={cn(
      "relative group overflow-hidden rounded-2xl border-2 transition-all duration-300",
      isCompleted
        ? "bg-muted/30 border-muted opacity-80"
        : isUrgent
          ? "bg-red-50 border-red-500 shadow-red-200 shadow-lg scale-[1.02]"
          : "bg-white border-border hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1"
    )}>
      <div className="p-5 flex items-start gap-4">
        {/* Status Icon */}
        <div className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm border-2",
          isCompleted
            ? "bg-green-100 border-green-200 text-green-600"
            : "bg-secondary/30 border-secondary text-secondary-foreground"
        )}>
          {isCompleted ? <Trophy className="w-6 h-6" /> : <Star className="w-6 h-6" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full border", difficultyColors[goal.difficulty as keyof typeof difficultyColors])}>
              {goal.difficulty}
            </span>
            {isUrgent && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full border bg-red-100 text-red-700 border-red-200 animate-pulse">
                Urgent • x2 Pts
              </span>
            )}
            <span className="text-xs font-bold text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full">
              {goal.points} pts
            </span>
          </div>

          <h3 className={cn("font-bold text-lg leading-tight", isCompleted && "line-through text-muted-foreground")}>
            {goal.title}
          </h3>

          {!isCompleted && (
            <div className="mt-4 flex gap-2">
              <Button
                onClick={() => handleComplete()}
                disabled={completeGoal.isPending}
                className="flex-1 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold shadow-lg shadow-green-500/20 active:translate-y-0.5 transition-all"
              >
                <Check className="w-4 h-4 mr-2" />
                Complete
              </Button>

              <Dialog open={helpDialogOpen} onOpenChange={setHelpDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="rounded-xl border-2 font-bold text-primary hover:bg-primary/10 hover:border-primary/50"
                  >
                    <HandHeart className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-3xl border-0 shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-center text-xl">Who helped you?</DialogTitle>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-3 p-2">
                    {users?.filter(u => u.id !== currentUserId).map(user => (
                      <button
                        key={user.id}
                        onClick={() => handleComplete(user.id)}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-transparent hover:border-primary/20 hover:bg-primary/5 transition-all"
                      >
                        <div className="text-4xl">{user.avatar}</div>
                        <span className="font-bold text-sm">{user.name}</span>
                        <span className="text-xs text-muted-foreground">+5% bonus</span>
                      </button>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}

          {isCompleted && goal.helpedByUserId && (
            <div className="mt-2 text-sm text-muted-foreground flex items-center gap-1">
              <HandHeart className="w-3 h-3" />
              Helped by {users?.find(u => u.id === goal.helpedByUserId)?.name}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
