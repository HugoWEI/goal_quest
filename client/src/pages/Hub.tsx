import { useStats, useUsers } from "@/hooks/use-game-data";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Award, TrendingUp, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function Hub() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: users, isLoading: usersLoading } = useUsers();

  const getRankIcon = (rank: string) => {
    switch(rank) {
      case 'Gold': return <Award className="w-20 h-20 text-yellow-400 drop-shadow-lg" />;
      case 'Silver': return <Award className="w-20 h-20 text-slate-300 drop-shadow-lg" />;
      case 'Bronze': return <Award className="w-20 h-20 text-orange-400 drop-shadow-lg" />;
      default: return <Award className="w-20 h-20 text-slate-100" />;
    }
  };

  const getRankColor = (rank: string) => {
    switch(rank) {
      case 'Gold': return "from-yellow-50 to-yellow-100 border-yellow-200";
      case 'Silver': return "from-slate-50 to-slate-100 border-slate-200";
      case 'Bronze': return "from-orange-50 to-orange-100 border-orange-200";
      default: return "from-gray-50 to-gray-100 border-gray-200";
    }
  };

  if (statsLoading || usersLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-48 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-muted/20 pb-24">
      {/* Hero Section */}
      <div className="bg-white rounded-b-[3rem] shadow-xl shadow-primary/5 p-8 pt-12 text-center border-b border-border">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-block"
        >
          <div className="relative">
            {getRankIcon(stats.rank)}
            <motion.div 
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 5 }}
              className="absolute -top-2 -right-2 text-2xl"
            >
              ✨
            </motion.div>
          </div>
        </motion.div>
        
        <h1 className="mt-4 text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
          Team Score
        </h1>
        <div className="text-6xl font-black mt-2 text-foreground tracking-tight">
          {stats.totalScore.toLocaleString()}
        </div>
        
        <div className={`mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-gradient-to-r ${getRankColor(stats.rank)}`}>
          <span className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Current Rank:</span>
          <span className="font-bold text-lg">{stats.rank}</span>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-lg mx-auto">
        {/* Weekly Progress */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-3xl shadow-lg border border-border"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">12-Week History</h3>
              <p className="text-sm text-muted-foreground">Keep the momentum going!</p>
            </div>
          </div>
          
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.history}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis 
                  dataKey="week" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#888' }} 
                  interval="preserveStartEnd"
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: 'var(--primary)', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="var(--primary)" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorScore)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Team Members */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-3xl shadow-lg border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Squad Goals</h3>
              <p className="text-sm text-muted-foreground">Who's contributing most?</p>
            </div>
          </div>
          
          <div className="space-y-4">
            {users?.sort((a,b) => b.score - a.score).map((user, idx) => (
              <div key={user.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-muted/50 transition-colors">
                <div className="w-8 font-bold text-muted-foreground text-center">#{idx + 1}</div>
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl border-2"
                  style={{ backgroundColor: `${user.color}20`, borderColor: user.color }}
                >
                  {user.avatar}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-lg">{user.name}</div>
                  <div className="text-xs text-muted-foreground font-medium">Level {Math.floor(user.score / 1000) + 1}</div>
                </div>
                <div className="font-black text-xl text-primary">{user.score}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
