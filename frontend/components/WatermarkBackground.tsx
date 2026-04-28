"use client";

export function WatermarkBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Watermark Pattern */}
      <div
        className="absolute inset-0 opacity-[0.01]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='200' xmlns='http://www.w3.org/2000/svg'%3E%3Ctext x='50%25' y='50%25' font-size='32' fill='%236366F1' text-anchor='middle' dominant-baseline='middle' font-family='system-ui' font-weight='bold'%3EFLAIRA%3C/text%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "400px 400px",
          backgroundPosition: "0 0",
        }}
      />
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-50/10 via-transparent to-accent-50/10" />
    </div>
  );
}
