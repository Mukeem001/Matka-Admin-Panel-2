import { useEffect } from "react";
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Smartphone, Building, QrCode } from "lucide-react";

const settingsSchema = z.object({
  appName: z.string().min(1),
  supportPhone: z.string().optional(),
  upiId: z.string().optional(),
  bankName: z.string().optional(),
  bankAccountNumber: z.string().optional(),
  bankIfscCode: z.string().optional(),
  qrCodeUrl: z.string().optional(),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export default function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const { mutate: update, isPending } = useUpdateSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        appName: settings.appName,
        supportPhone: settings.supportPhone || "",
        upiId: settings.upiId || "",
        bankName: settings.bankName || "",
        bankAccountNumber: settings.bankAccountNumber || "",
        bankIfscCode: settings.bankIfscCode || "",
        qrCodeUrl: settings.qrCodeUrl || "",
      });
    }
  }, [settings, form]);

  const onSubmit = (data: SettingsForm) => {
    update({ data }, {
      onSuccess: () => {
        toast({ title: "Settings saved successfully" });
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
      }
    });
  };

  if (isLoading) return <div className="animate-pulse h-96 bg-muted rounded-2xl" />;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-display font-bold">Global Settings</h2>
        <p className="text-muted-foreground mt-1">Configure app details, support, and company payment methods.</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card className="shadow-sm border-border/50">
          <CardHeader className="bg-muted/20 border-b border-border/50">
            <div className="flex items-center gap-2 text-primary">
              <Smartphone className="w-5 h-5" />
              <CardTitle>App Information</CardTitle>
            </div>
            <CardDescription>General application details shown to users.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Application Name</Label>
              <Input {...form.register("appName")} className="rounded-xl bg-card" />
            </div>
            <div className="space-y-2">
              <Label>Support WhatsApp/Phone</Label>
              <Input {...form.register("supportPhone")} className="rounded-xl bg-card" placeholder="+91 9999999999" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50">
          <CardHeader className="bg-muted/20 border-b border-border/50">
            <div className="flex items-center gap-2 text-primary">
              <Building className="w-5 h-5" />
              <CardTitle>Payment Configuration</CardTitle>
            </div>
            <CardDescription>Deposit destination details for your users.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 md:col-span-2 p-5 rounded-xl border border-border/50 bg-blue-50/50">
                <div className="flex items-center gap-2 mb-2">
                  <QrCode className="w-5 h-5 text-blue-600" />
                  <h4 className="font-semibold text-blue-900">UPI Integration</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-blue-900">Official UPI ID</Label>
                    <Input {...form.register("upiId")} className="rounded-xl bg-white border-blue-100" placeholder="merchant@upi" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-blue-900">QR Code Image URL (Optional)</Label>
                    <Input {...form.register("qrCodeUrl")} className="rounded-xl bg-white border-blue-100" placeholder="https://..." />
                  </div>
                </div>
              </div>

              <div className="space-y-2 md:col-span-2 mt-2">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-primary rounded-full" /> Manual Bank Transfer Details
                </h4>
              </div>

              <div className="space-y-2">
                <Label>Bank Name</Label>
                <Input {...form.register("bankName")} className="rounded-xl bg-card" placeholder="e.g. HDFC Bank" />
              </div>
              <div className="space-y-2">
                <Label>Account Number</Label>
                <Input {...form.register("bankAccountNumber")} className="rounded-xl bg-card font-mono" placeholder="00000000000" />
              </div>
              <div className="space-y-2">
                <Label>IFSC Code</Label>
                <Input {...form.register("bankIfscCode")} className="rounded-xl bg-card font-mono uppercase" placeholder="HDFC0000123" />
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-border/50 flex justify-end">
              <Button type="submit" className="btn-primary-gradient px-8 h-12 text-base shadow-lg" disabled={isPending}>
                {isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                Save Configuration
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
