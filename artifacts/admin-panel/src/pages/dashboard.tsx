import { useGetDashboardStats } from "@workspace/api-client-react";
import { Users, Ticket, TrendingUp, Store, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-2xl" />
        ))}
      </div>
    );
  }

  const statCards = [
    { title: "Total Users", value: stats.totalUsers, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Bids Today", value: stats.totalBidsToday, icon: Ticket, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { title: "Total Profit", value: `₹${stats.totalProfit.toLocaleString()}`, icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "Active Markets", value: stats.activeMarkets, icon: Store, color: "text-amber-500", bg: "bg-amber-500/10" },
    { title: "Deposits Today", value: `₹${stats.depositsToday.toLocaleString()}`, icon: ArrowDownToLine, color: "text-violet-500", bg: "bg-violet-500/10" },
    { title: "Withdrawals Today", value: `₹${stats.withdrawalsToday.toLocaleString()}`, icon: ArrowUpFromLine, color: "text-rose-500", bg: "bg-rose-500/10" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-none shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <h3 className="text-3xl font-display font-bold text-foreground mt-1">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border/50 pb-4">
          <CardTitle className="text-lg font-display">Recent Bids</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/20 hover:bg-muted/20">
                <TableHead className="pl-6">User</TableHead>
                <TableHead>Market</TableHead>
                <TableHead>Game Type</TableHead>
                <TableHead>Number</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.recentBids.map((bid) => (
                <TableRow key={bid.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="pl-6 font-medium">{bid.userName}</TableCell>
                  <TableCell>{bid.marketName}</TableCell>
                  <TableCell><Badge variant="outline">{bid.gameType}</Badge></TableCell>
                  <TableCell className="font-mono">{bid.number}</TableCell>
                  <TableCell className="text-right font-semibold text-emerald-600">₹{bid.amount}</TableCell>
                  <TableCell>
                    <Badge variant={bid.status === 'win' ? 'default' : bid.status === 'loss' ? 'destructive' : 'secondary'}>
                      {bid.status.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-6 text-right text-muted-foreground text-sm">
                    {format(new Date(bid.createdAt), 'PP p')}
                  </TableCell>
                </TableRow>
              ))}
              {stats.recentBids.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    No recent bids found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
