export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/80 backdrop-blur-md">
      <div className="relative flex flex-col items-center">
        {/* Futuristic Hexagon Loader */}
        <div className="relative h-24 w-24">
          <div className="absolute inset-0 animate-[spin_3s_linear_infinite] opacity-20">
            <svg viewBox="0 0 100 100" className="h-full w-full fill-none stroke-dc-accent stroke-[0.5]">
              <path d="M50 5 L90 25 L90 75 L50 95 L10 75 L10 25 Z" />
            </svg>
          </div>
          <div className="absolute inset-0 animate-[spin_2s_linear_infinite_reverse] opacity-40">
            <svg viewBox="0 0 100 100" className="h-full w-full fill-none stroke-dc-blue stroke-[1]">
              <path d="M50 15 L80 32 L80 68 L50 85 L20 68 L20 32 Z" />
            </svg>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-4 w-4 rounded-full bg-dc-accent shadow-[0_0_15px_var(--dc-accent)] animate-pulse" />
          </div>
        </div>

        {/* Text Section */}
        <div className="mt-10 space-y-4 text-center">
          <div className="flex justify-center">
            <h2 className="text-lg font-black tracking-[0.5em] text-foreground uppercase overflow-hidden border-r-2 border-dc-accent whitespace-nowrap animate-typing font-outfit">
              INITIALISING_DEV_CORE
            </h2>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              <span className="h-1 w-1 rounded-full bg-dc-accent animate-ping" />
              Establishing Neural Link
            </div>
            <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest animate-pulse delay-75">
              Optimising Data Stream
            </div>
          </div>
        </div>

        {/* Progress Bar (Visual Only) */}
        <div className="mt-8 h-1 w-48 overflow-hidden rounded-full bg-muted/20">
          <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-dc-accent to-transparent animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
