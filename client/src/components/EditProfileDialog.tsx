import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useUpdateUser } from "@/hooks/use-game-data";
import { zodResolver } from "@hookform/resolvers/zod";
import { User } from "@shared/schema";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const CUTE_ANIMALS = ["🐱", "🐹", "🦦", "🦊", "🐨", "🐼", "🐭", "🐰", "🐯", "🐶", "🦁", "🐮", "🐷", "🐸", "🐵"];

const formSchema = z.object({
    name: z.string().min(1, "Name is required"),
    avatar: z.string().min(1, "Avatar is required"),
});

interface EditProfileDialogProps {
    user: User;
}

export default function EditProfileDialog({ user }: EditProfileDialogProps) {
    const [open, setOpen] = useState(false);
    const updateUser = useUpdateUser();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: user.name,
            avatar: user.avatar,
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            await updateUser.mutateAsync({
                id: user.id,
                data: values,
            });
            setOpen(false);
        } catch (error) {
            console.error("Failed to update profile:", error);
            alert("Failed to update profile. Please try again. " + (error as Error).message);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    ✏️ Edit Profile
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Name</label>
                        <Input {...form.register("name")} placeholder="Your name" />
                        {form.formState.errors.name && (
                            <p className="text-red-500 text-sm">{form.formState.errors.name.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Choose your Avatar</label>
                        <div className="grid grid-cols-5 gap-2">
                            {CUTE_ANIMALS.map((animal) => (
                                <button
                                    key={animal}
                                    type="button"
                                    onClick={() => form.setValue("avatar", animal)}
                                    className={`text-2xl p-2 rounded-lg transition-all hover:scale-110 ${form.watch("avatar") === animal
                                        ? "bg-primary/20 ring-2 ring-primary"
                                        : "hover:bg-muted"
                                        }`}
                                >
                                    {animal}
                                </button>
                            ))}
                        </div>
                        {form.formState.errors.avatar && (
                            <p className="text-red-500 text-sm">{form.formState.errors.avatar.message}</p>
                        )}
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={updateUser.isPending}>
                            {updateUser.isPending ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
