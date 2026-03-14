import { useState } from "react";
import { useGetMarkets, useCreateMarket, useUpdateMarket, useDeleteMarket, getGetMarketsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus, Edit2, Trash2, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import type { Market } from "@workspace/api-client-react/dist/generated/api.schemas";

const marketSchema = z.object({
  name: z.string().min(1, "Name is required"),
  openTime: z.string().min(1, "Open time is required"),
  closeTime: z.string().min(1, "Close time is required"),
  isActive: z.boolean(),
});

type MarketForm = z.infer<typeof marketSchema>;

function MarketDialog({ market, open, setOpen }: { market?: Market | null, open: boolean, setOpen: (v: boolean) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useCreateMarket();
  const updateMutation = useUpdateMarket();

  const form = useForm<MarketForm>({
    resolver: zodResolver(marketSchema),
    defaultValues: {
      name: market?.name || "",
      openTime: market?.openTime || "09:00",
      closeTime: market?.closeTime || "21:00",
      isActive: market?.isActive ?? true,
    },
  });

  const onSubmit = (data: MarketForm) => {
    const action = market 
      ? updateMutation.mutateAsync({ id: market.id, data })
      : createMutation.mutateAsync({ data });

    action.then(() => {
      queryClient.invalidateQueries({ queryKey: getGetMarketsQueryKey() });
      toast({ title: `Market ${market ? 'updated' : 'created'} successfully` });
      setOpen(false);
      form.reset();
    }).catch((err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{market ? 'Edit Market' : 'Add New Market'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Market Name</Label>
            <Input {...form.register("name")} placeholder="e.g. KALYAN" className="rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Open Time</Label>
              <Input type="time" {...form.register("openTime")} className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Close Time</Label>
              <Input type="time" {...form.register("closeTime")} className="rounded-xl" />
            </div>
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-muted/30">
            <Label className="cursor-pointer">Active Status</Label>
            <Switch 
              checked={form.watch("isActive")}
              onCheckedChange={(c) => form.setValue("isActive", c)}
            />
          </div>
          <Button type="submit" className="w-full btn-primary-gradient mt-2" disabled={createMutation.isPending || updateMutation.isPending}>
            {market ? 'Update Market' : 'Create Market'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Markets() {
  const { data: markets, isLoading } = useGetMarkets();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const deleteMutation = useDeleteMarket();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMarket, setEditingMarket] = useState<Market | null>(null);

  const handleDelete = (id: number) => {
    if (!confirm("Are you sure you want to delete this market?")) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMarketsQueryKey() });
        toast({ title: "Market deleted" });
      }
    });
  };

  const openEdit = (m: Market) => {
    setEditingMarket(m);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditingMarket(null);
    setDialogOpen(true);
  };

  if (isLoading) return <div className="animate-pulse h-64 bg-muted rounded-2xl" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold">Market Management</h2>
          <p className="text-muted-foreground mt-1">Add and manage lottery markets and timings.</p>
        </div>
        <Button onClick={openCreate} className="btn-primary-gradient gap-2">
          <Plus className="w-4 h-4" /> Add Market
        </Button>
      </div>

      <Card className="border-border/50 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="pl-6">Market Name</TableHead>
              <TableHead>Timings</TableHead>
              <TableHead>Results (O/C)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {markets?.map((market) => (
              <TableRow key={market.id}>
                <TableCell className="pl-6 font-semibold">{market.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>{market.openTime} - {market.closeTime}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-mono font-medium tracking-widest text-primary">
                    {market.openResult || '***'} - {market.jodiResult || '**'} - {market.closeResult || '***'}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={market.isActive ? 'default' : 'secondary'} className={market.isActive ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                    {market.isActive ? 'Active' : 'Closed'}
                  </Badge>
                </TableCell>
                <TableCell className="pr-6 text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(market)} className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(market.id)} className="text-rose-600 hover:text-rose-700 hover:bg-rose-50">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {dialogOpen && (
        <MarketDialog open={dialogOpen} setOpen={setDialogOpen} market={editingMarket} />
      )}
    </div>
  );
}
