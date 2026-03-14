import { useState } from "react";
import { useGetBids } from "@workspace/api-client-react";
import { format } from "date-fns";

import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export default function Bids() {
  const [status, setStatus] = useState("all");
  
  const { data, isLoading } = useGetBids({ 
    page: 1, 
    limit: 100, 
    status: status !== 'all' ? status : undefined 
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold">Game Bids</h2>
          <p className="text-muted-foreground mt-1">Real-time view of all user bets across markets.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-40 rounded-xl bg-card border-border/50">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="win">Won</SelectItem>
              <SelectItem value="loss">Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-border/50 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="pl-6">Date</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Market</TableHead>
              <TableHead>Game Type</TableHead>
              <TableHead className="text-center">Bid Number</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="pr-6 text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : data?.bids.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-12 text-muted-foreground">No bids found.</TableCell></TableRow>
            ) : data?.bids.map((bid) => (
              <TableRow key={bid.id}>
                <TableCell className="pl-6 text-sm text-muted-foreground">
                  {format(new Date(bid.createdAt), 'PP p')}
                </TableCell>
                <TableCell className="font-medium text-foreground">{bid.userName}</TableCell>
                <TableCell className="font-semibold text-blue-600">{bid.marketName}</TableCell>
                <TableCell><Badge variant="outline" className="bg-background">{bid.gameType}</Badge></TableCell>
                <TableCell className="text-center font-mono font-bold text-lg tracking-widest">{bid.number}</TableCell>
                <TableCell className="text-right font-mono font-bold text-emerald-600">₹{bid.amount}</TableCell>
                <TableCell className="pr-6 text-right">
                  <Badge variant={bid.status === 'win' ? 'default' : bid.status === 'loss' ? 'destructive' : 'secondary'} className={bid.status === 'win' ? 'bg-emerald-500' : ''}>
                    {bid.status.toUpperCase()}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
