import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateGoal } from "@/hooks/use-game-data";
import { Plus, Sparkles, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

const formSchema = z.object({
  title: z.string().min(1, "What's the goal?"),
  difficulty: z.enum(["Low", "Medium", "High"]),
  deadline: z.string(), // Keep as string for the form input
});

interface Props {
  userId: number;
}

const POINTS_MAP = { Low: 100, Medium: 200, High: 300 };

export function CreateGoalDialog({ userId }: Props) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createGoal = useCreateGoal();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      difficulty: "Low",
      deadline: new Date().toISOString().split("T")[0] as any,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await createGoal.mutateAsync({
        userId,
        title: values.title,
        difficulty: values.difficulty,
        points: POINTS_MAP[values.difficulty],
        deadline: new Date(values.deadline),
      });
      toast({
        title: "Goal Added! 🎯",
        description: "Good luck! You can do this!",
      });
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create goal",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          className="rounded-full shadow-lg shadow-primary/25 bg-gradient-to-r from-primary to-pink-500 hover:scale-105 transition-transform"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Goal
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-3xl border-0 shadow-2xl bg-white/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2 text-primary">
            <Sparkles className="w-6 h-6 text-yellow-400 fill-yellow-400" />
            New Goal
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Goal Description</label>
            <Input
              {...form.register("title")}
              placeholder="e.g. Clean my room"
              className="rounded-xl border-2 border-border/50 focus:border-primary/50 focus:ring-primary/20 h-12 text-lg bg-secondary/20"
            />
            {form.formState.errors.title && (
              <p className="text-destructive text-sm font-bold">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Importance</label>
            <Select
              onValueChange={(val) => form.setValue("difficulty", val as any)}
              defaultValue="Low"
            >
              <SelectTrigger className="w-full h-12 rounded-xl border-2 border-border/50 bg-secondary/20 font-bold">
                <SelectValue placeholder="Select importance" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-0 shadow-xl bg-white">
                <SelectItem value="Low" className="focus:bg-green-50 text-green-600 font-bold">
                  🌱 Low (100 pts)
                </SelectItem>
                <SelectItem value="Medium" className="focus:bg-blue-50 text-blue-600 font-bold">
                  🌿 Medium (200 pts)
                </SelectItem>
                <SelectItem value="High" className="focus:bg-purple-50 text-purple-600 font-bold">
                  🌲 High (300 pts)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Deadline</label>
            <Input
              type="date"
              {...form.register("deadline")}
              className="rounded-xl border-2 border-border/50 focus:border-primary/50 focus:ring-primary/20 h-12 text-lg bg-secondary/20"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-12 rounded-xl text-lg font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
            disabled={createGoal.isPending}
          >
            {createGoal.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Goal"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
