import { Link, useLocation } from "wouter";
import { useUsers } from "@/hooks/use-game-data";
import { Home, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { data: users } = useUsers();

  const navItemClass = (isActive: boolean, color?: string) => cn(
    "flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 transform",
    isActive 
      ? "bg-white shadow-lg -translate-y-2 scale-110 text-primary border-2 border-primary/10" 
      : "text-muted-foreground hover:bg-white/50 hover:-translate-y-1"
  );

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 p-4 pb-6 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none flex justify-center">
      <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-xl shadow-primary/5 rounded-2xl p-2 px-4 flex items-center gap-2 pointer-events-auto max-w-full overflow-x-auto">
        
        {/* Main Hub */}
        <Link href="/" className={navItemClass(location === "/")}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-400 to-purple-400 flex items-center justify-center text-white shadow-md">
            <Trophy className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Hub</span>
        </Link>

        <div className="w-px h-8 bg-border mx-2" />

        {/* User Tabs */}
        {users?.map((user) => (
          <Link key={user.id} href={`/user/${user.id}`} className={navItemClass(location === `/user/${user.id}`)}>
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-sm border-2 transition-colors"
              style={{ 
                backgroundColor: location === `/user/${user.id}` ? user.color : '#f3f4f6',
                borderColor: user.color 
              }}
            >
              {user.avatar}
            </div>
            <span className="text-[10px] font-bold mt-1 uppercase tracking-wider truncate max-w-[60px] text-center">
              {user.name}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
