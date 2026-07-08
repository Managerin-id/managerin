import { useState } from "react";
import { useGetProfile, getGetProfileQueryKey, useUpdateProfile } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { User, MapPin, Music2, DollarSign } from "lucide-react";

export default function ProfilePage() {
  const qc = useQueryClient();
  const { data: profile, isLoading } = useGetProfile({
    query: { queryKey: getGetProfileQueryKey() },
  });
  const { mutate: updateProfile } = useUpdateProfile({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetProfileQueryKey() }),
    },
  });

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");

  const startEdit = () => {
    setName(profile?.name ?? "");
    setBio(profile?.bio ?? "");
    setEditing(true);
  };

  const save = () => {
    updateProfile({ data: { name, bio } });
    setEditing(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100dvh-4rem)] text-muted-foreground text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] md:h-full overflow-y-auto px-4 pt-6 pb-8 gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Profile</h1>
        {!editing ? (
          <button
            onClick={startEdit}
            className="text-xs font-semibold text-primary px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
          >
            Edit
          </button>
        ) : (
          <button
            onClick={save}
            className="text-xs font-semibold text-primary px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
          >
            Save
          </button>
        )}
      </div>

      {/* Avatar */}
      <div className="flex flex-col items-center gap-3">
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center border-2 border-primary/20">
          <User className="w-10 h-10 text-muted-foreground" />
        </div>
        {editing ? (
          <input
            className="text-xl font-display font-bold text-center bg-transparent border-b border-primary outline-none text-foreground"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        ) : (
          <h2 className="text-xl font-display font-bold">{profile?.name}</h2>
        )}
        {editing ? (
          <textarea
            className="text-sm text-muted-foreground text-center bg-card border border-border rounded-lg p-2 w-full resize-none outline-none"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        ) : (
          <p className="text-sm text-muted-foreground text-center px-4">{profile?.bio ?? "No bio yet."}</p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: MapPin, label: "Location", value: profile?.location ?? "—" },
          { icon: Music2, label: "Instruments", value: profile?.instruments?.join(", ") ?? "—" },
          { icon: DollarSign, label: "Rate/hr", value: profile?.hourlyRate ? `$${profile.hourlyRate}` : "—" },
          { icon: User, label: "For Hire", value: profile?.isAvailableForHire ? "Available" : "Unavailable" },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-card border border-border/60 rounded-xl p-3 flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
              <Icon className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-wider text-muted-foreground/60">{label.toUpperCase()}</p>
              <p className="text-sm font-medium text-foreground">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
