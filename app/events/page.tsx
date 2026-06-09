import { Calendar, MapPin, Users, ArrowRight, Trophy, Plus } from "lucide-react";
import Link from "next/link";

// Events are real entries from organisers — no fake registration counts.
// Until the database has an events table, we show a clean empty state
// with a "Submit Event" CTA for community organisers.

export default function EventsPage() {
  // TODO: Replace with db.select() from an events table once created.
  const events: {
    title: string;
    date: string;
    type: string;
    location: string;
  }[] = [];

  return (
    <div className="mx-auto max-w-6xl p-6 lg:p-10 space-y-10 animate-in">
      <header className="space-y-2">
        <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight">
          Community Events
        </h1>
        <p className="text-muted-foreground text-sm max-w-xl">
          Workshops, hackathons, and meetups organised by the DevConnect
          community. All listings are verified by moderators.
        </p>
      </header>

      {events.length === 0 ? (
        /* ─── Empty state ─────────────────────────────────── */
        <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-border rounded-[2.5rem] bg-muted/10 text-center space-y-6">
          <Calendar className="h-14 w-14 text-muted-foreground/20" />
          <div className="space-y-2">
            <h3 className="text-xl font-bold">No events scheduled yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Events will appear here once community organisers submit them for
              review. Want to host one?
            </p>
          </div>
          <button className="dc-btn-accent px-8 py-3 flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Submit an Event
          </button>
        </div>
      ) : (
        /* ─── Event cards (shown only when real entries exist) ─ */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((e, i) => (
            <div
              key={i}
              className="dc-card group relative flex flex-col bg-card/50 hover:bg-card"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="dc-badge bg-dc-violet/10 text-dc-violet border-dc-violet/20 uppercase tracking-tighter text-[10px]">
                  {e.type}
                </span>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-4 group-hover:text-dc-accent transition-colors">
                {e.title}
              </h3>
              <div className="space-y-2 mt-auto">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {e.date}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {e.location}
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-border">
                <button className="dc-btn-accent w-full py-2.5 text-sm flex items-center justify-center gap-2">
                  Register <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Host CTA — always visible */}
      <div className="dc-card bg-dc-accent/5 border-dc-accent/20 p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center lg:text-left">
          <h3 className="text-xl font-bold flex items-center gap-2 justify-center lg:justify-start">
            <Trophy className="h-5 w-5 text-dc-accent" />
            Host a Community Event
          </h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Organise a hackathon, workshop, or study group for the DevConnect
            community. Submit a proposal for review.
          </p>
        </div>
        <button className="dc-btn-primary px-8 py-3 shrink-0">
          Submit Proposal
        </button>
      </div>
    </div>
  );
}
