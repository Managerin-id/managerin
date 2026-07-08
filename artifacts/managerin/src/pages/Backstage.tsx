import { useParams } from "wouter";
import { 
  useGetBand, getGetBandQueryKey,
  useGetBandMembers, getGetBandMembersQueryKey,
  useGetBandEvents, getGetBandEventsQueryKey,
  useGetSetlists, getGetSetlistsQueryKey,
  useGetBandActivity, getGetBandActivityQueryKey
} from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Mic2, FileText, Activity, MapPin, Clock } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function Backstage() {
  const params = useParams();
  const bandId = parseInt(params.bandId || "0", 10);

  const { data: band, isLoading: bandLoading } = useGetBand(bandId, {
    query: { enabled: !!bandId, queryKey: getGetBandQueryKey(bandId) }
  });

  const { data: members, isLoading: membersLoading } = useGetBandMembers(bandId, {
    query: { enabled: !!bandId, queryKey: getGetBandMembersQueryKey(bandId) }
  });

  const { data: events, isLoading: eventsLoading } = useGetBandEvents(bandId, {
    query: { enabled: !!bandId, queryKey: getGetBandEventsQueryKey(bandId) }
  });

  const { data: setlists, isLoading: setlistsLoading } = useGetSetlists(bandId, {
    query: { enabled: !!bandId, queryKey: getGetSetlistsQueryKey(bandId) }
  });

  const { data: activities, isLoading: activityLoading } = useGetBandActivity(bandId, {
    query: { enabled: !!bandId, queryKey: getGetBandActivityQueryKey(bandId) }
  });

  const isLoading = bandLoading || membersLoading || eventsLoading || setlistsLoading || activityLoading;

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-10 w-full max-w-md rounded-lg" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!band) return <div className="p-8 text-center">Band not found</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      {/* Header */}
      <div className="bg-card border-b border-border/50 p-6 md:p-8 pt-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-secondary/5 opacity-50" />
        <div className="relative z-10 flex items-end gap-6">
          <Avatar className="h-20 w-20 md:h-24 md:w-24 rounded-2xl shadow-lg border-2 border-secondary/20 bg-secondary/10 text-secondary">
            <AvatarFallback className="rounded-2xl text-2xl font-bold bg-transparent">
              {band.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1 mb-1">
            <Badge variant="secondary" className="bg-secondary/20 text-secondary border-none mb-2">
              Backstage Mode
            </Badge>
            <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground">{band.name}</h1>
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              {band.genre || "Mixed Genre"} <span className="w-1 h-1 rounded-full bg-muted-foreground" /> {band.memberCount} Members
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-8">
        <Tabs defaultValue="events" className="space-y-6">
          <TabsList className="bg-card border border-border/50 p-1 w-full max-w-md grid grid-cols-4 rounded-xl">
            <TabsTrigger value="events" className="rounded-lg data-[state=active]:bg-secondary/20 data-[state=active]:text-secondary">Events</TabsTrigger>
            <TabsTrigger value="setlists" className="rounded-lg data-[state=active]:bg-secondary/20 data-[state=active]:text-secondary">Setlists</TabsTrigger>
            <TabsTrigger value="members" className="rounded-lg data-[state=active]:bg-secondary/20 data-[state=active]:text-secondary">Roster</TabsTrigger>
            <TabsTrigger value="activity" className="rounded-lg data-[state=active]:bg-secondary/20 data-[state=active]:text-secondary">Log</TabsTrigger>
          </TabsList>

          <TabsContent value="events" className="space-y-4">
            {events?.length === 0 ? (
              <div className="text-center p-12 bg-card rounded-xl border border-dashed border-border text-muted-foreground">
                No upcoming events for {band.name}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {events?.map(event => (
                  <Card key={event.id} className="border-border/50 hover:border-secondary/50 transition-colors">
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <Badge variant="outline" className="uppercase text-[10px] tracking-wider font-semibold border-secondary/30 text-secondary">
                          {event.eventType}
                        </Badge>
                        <span className="text-sm font-medium text-foreground bg-muted px-2 py-1 rounded-md">
                          {format(parseISO(event.startAt), "MMM d")}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg mb-1">{event.title}</h3>
                      <div className="space-y-2 mt-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-secondary/70" />
                          <span>{format(parseISO(event.startAt), "h:mm a")} - {format(parseISO(event.endAt), "h:mm a")}</span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-secondary/70" />
                            <span>{event.location}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="setlists" className="space-y-4">
            {setlists?.length === 0 ? (
              <div className="text-center p-12 bg-card rounded-xl border border-dashed border-border text-muted-foreground">
                No setlists built yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {setlists?.map(setlist => (
                  <Card key={setlist.id} className="border-border/50 group hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-5 flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center shrink-0 group-hover:bg-primary/10 group-hover:border-primary/30 transition-colors">
                        <FileText className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg text-foreground group-hover:text-primary transition-colors">{setlist.name}</h3>
                        <p className="text-sm text-muted-foreground">{setlist.songCount} songs</p>
                        {setlist.description && <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-1">{setlist.description}</p>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="members" className="space-y-4">
            <div className="bg-card border border-border/50 rounded-xl overflow-hidden">
              <div className="divide-y divide-border">
                {members?.map(member => (
                  <div key={member.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-10 h-10 border border-border">
                        <AvatarFallback className="bg-secondary/10 text-secondary font-bold">
                          {member.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{member.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <Mic2 className="w-3 h-3" /> {member.instrument || "Musician"}
                        </p>
                      </div>
                    </div>
                    <Badge variant={member.role === 'admin' ? 'default' : 'outline'} className={member.role === 'admin' ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80' : ''}>
                      {member.role}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="activity">
            <Card className="border-border/50">
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {activities?.map(activity => (
                    <div key={activity.id} className="p-4 flex items-start gap-4">
                      <div className="mt-0.5 w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <Activity className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm">
                          <span className="font-semibold text-foreground">{activity.actorName}</span>{' '}
                          <span className="text-muted-foreground">{activity.action}</span>{' '}
                          {activity.entityName && <span className="font-medium text-foreground">{activity.entityName}</span>}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(parseISO(activity.createdAt), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                  ))}
                  {activities?.length === 0 && (
                    <div className="p-6 text-center text-muted-foreground text-sm">
                      No activity recorded.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}