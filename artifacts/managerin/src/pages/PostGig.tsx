import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateGig, getGetGigsQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronLeft } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters."),
  gigType: z.string().min(1, "Please select a gig type."),
  venue: z.string().min(2, "Venue is required."),
  city: z.string().min(2, "City is required."),
  startAt: z.string().min(1, "Start date/time is required."),
  endAt: z.string().min(1, "End date/time is required."),
  payAmount: z.coerce.number().min(0, "Pay amount cannot be negative."),
  instrumentsNeeded: z.string().transform(val => val.split(',').map(s => s.trim()).filter(Boolean)),
  escrowHeld: z.boolean().default(false),
  description: z.string().optional(),
});

export default function PostGig() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      gigType: "cover-band",
      venue: "",
      city: "",
      startAt: new Date().toISOString().slice(0, 16),
      endAt: new Date(Date.now() + 4 * 3600000).toISOString().slice(0, 16),
      payAmount: 150,
      instrumentsNeeded: [] as any,
      escrowHeld: false,
      description: "",
    },
  });

  const createGigMutation = useCreateGig({
    mutation: {
      onSuccess: () => {
        toast({ title: "Gig Posted", description: "Your gig vacancy is now live." });
        queryClient.invalidateQueries({ queryKey: getGetGigsQueryKey() });
        setLocation("/gigs");
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to post gig. Please try again.", variant: "destructive" });
      }
    }
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Format dates to ISO strings for API
    const formattedValues = {
      ...values,
      startAt: new Date(values.startAt).toISOString(),
      endAt: new Date(values.endAt).toISOString(),
      currency: "USD",
    };
    
    createGigMutation.mutate({ data: formattedValues });
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-3xl mx-auto pb-24">
      <header className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/gigs")} className="shrink-0">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Post a Gig</h1>
          <p className="text-sm text-muted-foreground mt-1">Hire musicians for your upcoming show.</p>
        </div>
      </header>

      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gig Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Wedding Reception at The Grand" {...field} className="bg-background" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="gigType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cover-band">Cover Band</SelectItem>
                          <SelectItem value="original">Original Music</SelectItem>
                          <SelectItem value="studio">Studio Session</SelectItem>
                          <SelectItem value="corporate">Corporate / Event</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="payAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pay Amount (USD)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="150" {...field} className="bg-background font-mono" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="venue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Venue</FormLabel>
                      <FormControl>
                        <Input placeholder="The Grand Hotel" {...field} className="bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="Austin, TX" {...field} className="bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="startAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} className="bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} className="bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="instrumentsNeeded"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Instruments Needed</FormLabel>
                    <FormControl>
                      <Input placeholder="Bass, Drums, Keys (comma separated)" {...field} value={Array.isArray(field.value) ? field.value.join(', ') : field.value} className="bg-background" />
                    </FormControl>
                    <FormDescription>Comma separated list</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Details / Requirements</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Attire is all black. Bring your own amp. Must know standard 40-song wedding setlist." 
                        className="bg-background min-h-[100px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="escrowHeld"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border p-4 bg-background/50">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Use Escrow Protection
                      </FormLabel>
                      <FormDescription>
                        Hold funds in escrow to guarantee payment for musicians. Highly recommended.
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              <div className="pt-4 border-t border-border flex justify-end">
                <Button type="button" variant="ghost" className="mr-4" onClick={() => setLocation("/gigs")}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createGigMutation.isPending} className="font-bold px-8">
                  {createGigMutation.isPending ? "Posting..." : "Post Gig"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}