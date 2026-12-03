
"use client";

const Spinner = () => {
  return (
    <div
      className="flex items-center justify-center p-8"
      role="status"
      aria-label="Loading"
    >
      <div className="relative flex size-16 items-center justify-center">

        {/* Main orbit */}
        <div
          className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-ter border-r-ter"
          style={{ animationDuration: "1s" }}
        />

        {/* Secondary orbit */}
        <div
          className="absolute inset-2 animate-spin rounded-full border-2 border-border border-l-ter opacity-65"
          style={{
            animationDuration: "1.6s",
            animationDirection: "reverse",
          }}
        />

        {/* Center glow */}
        <div className="size-2 rounded-full bg-ter shadow-lg shadow-ter/20 animate-pulse" />

        {/* Ripple */}
        <div
          className="absolute size-5 animate-ping rounded-full border border-ter opacity-0"
          style={{ animationDuration: "1.5s" }}
        />

      </div>

      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Spinner;
