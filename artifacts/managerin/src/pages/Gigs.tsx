import { useState } from "react";
import { Link } from "wouter";
import { useGetGigs, getGetGigsQueryKey, useApplyForGig, getGetDashboardQueryKey } from "@workspace/api-client-react";
import { format, parseISO } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Calendar, Clock, DollarSign, ShieldCheck, Music2, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Gigs() {
  const [filter, setFilter] = useState<string>("open");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: gigs, isLoading } = useGetGigs(
    { status: filter as any },
    { query: { queryKey: getGetGigsQueryKey({ status: filter as any }) } }
  );

  const applyMutation = useApplyForGig({
    mutation: {
      onSuccess: () => {
        toast({ title: "Application sent", description: "You've applied for this gig!" });
        queryClient.invalidateQueries({ queryKey: getGetGigsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
      }
    }
  });

  const handleApply = (gigId: number) => {
    applyMutation.mutate({ gigId, data: { applicantName: "Current User" } });
  };

  return (
    <div className="p-4 md:p-8 space-y-6 animate-in fade-in duration-500 pb-24">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Gig Board</h1>
          <p className="text-sm text-muted-foreground mt-1">Find your next stage or track your bookings.</p>
        </div>
        <Link href="/gigs/new">
          <Button className="w-full sm:w-auto gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-4 h-4" /> Post a Gig
          </Button>
        </Link>
      </header>

      <Tabs defaultValue="open" onValueChange={setFilter} className="w-full">
        <TabsList className="grid grid-cols-3 w-full max-w-md bg-card border border-border/50 p-1 rounded-xl">
          <TabsTrigger value="open" className="rounded-lg">Open</TabsTrigger>
          <TabsTrigger value="applied" className="rounded-lg">Applied</TabsTrigger>
          <TabsTrigger value="confirmed" className="rounded-lg">Confirmed</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      ) : gigs?.length === 0 ? (
        <div className="text-center p-12 bg-card rounded-xl border border-dashed border-border text-muted-foreground">
          No gigs found for this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {gigs?.map(gig => (
            <Card key={gig.id} className="border-border/50 overflow-hidden relative group hover:border-primary/50 transition-colors">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/50 group-hover:bg-primary transition-colors" />
              <CardContent className="p-5 md:p-6">
                <div className="flex flex-col md:flex-row gap-6 justify-between">
                  <div className="space-y-4 flex-1">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs uppercase tracking-wider font-semibold border-primary/30 text-primary">
                          {gig.gigType}
                        </Badge>
                        {gig.escrowHeld && (
                          <Badge variant="secondary" className="text-[10px] bg-secondary/10 text-secondary border-none flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Escrow Protected
                          </Badge>
                        )}
                      </div>
                      <h2 className="text-xl md:text-2xl font-display font-bold text-foreground mb-1">
                        {gig.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-primary/70" /> {gig.venue}, {gig.city}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-primary/70" /> {format(parseISO(gig.startAt), "MMM d, yyyy")}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-primary/70" /> {format(parseISO(gig.startAt), "h:mm a")} - {format(parseISO(gig.endAt), "h:mm a")}
                        </span>
                      </div>
                    </div>

                    {gig.instrumentsNeeded && gig.instrumentsNeeded.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <Music2 className="w-3 h-3" /> Looking For
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {gig.instrumentsNeeded.map(inst => (
                            <span key={inst} className="text-xs bg-muted px-2.5 py-1 rounded-md text-foreground font-medium border border-border">
                              {inst}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between items-start md:items-end gap-4 shrink-0 bg-muted/20 p-4 rounded-xl border border-border/50 md:min-w-[200px]">
                    <div className="text-left md:text-right w-full">
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Pay</p>
                      <p className="text-3xl font-mono font-bold text-foreground flex items-center md:justify-end">
                        <DollarSign className="w-6 h-6 text-primary" />
                        {gig.payAmount} <span className="text-sm font-sans text-muted-foreground ml-1 font-medium">{gig.currency || 'USD'}</span>
                      </p>
                    </div>

                    {filter === 'open' && (
                      <Button 
                        className="w-full font-bold tracking-wide shadow-lg shadow-primary/20"
                        onClick={() => handleApply(gig.id)}
                        disabled={applyMutation.isPending}
                      >
                        {applyMutation.isPending ? "Applying..." : "Apply Now"}
                      </Button>
                    )}
                    
                    {filter === 'applied' && (
                      <div className="w-full text-center py-2 bg-secondary/10 text-secondary border border-secondary/20 rounded-md text-sm font-semibold">
                        Application Sent
                      </div>
                    )}
                    
                    {filter === 'confirmed' && (
                      <div className="w-full text-center py-2 bg-primary/10 text-primary border border-primary/20 rounded-md text-sm font-semibold flex items-center justify-center gap-2">
                        <Calendar className="w-4 h-4" /> Booked
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}