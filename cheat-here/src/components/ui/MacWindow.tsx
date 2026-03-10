interface MacWindowProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
}

export default function MacWindow({ children, title = "app.window", className = "" }: MacWindowProps) {
  return (
    <div
      className={`rounded-xl overflow-hidden ${className}`}
      style={{
        background: "rgba(18, 18, 22, 0.85)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow:
          "0 0 0 1px rgba(0,0,0,0.6), 0 32px 64px rgba(0,0,0,0.7), 0 8px 24px rgba(0,0,0,0.5)",
      }}
    >
      {/* Titlebar */}
      <div
        className="flex items-center gap-2 px-4 h-9"
        style={{
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)",
        }}
      >
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: "#ff5f57" }} />
          <div className="w-3 h-3 rounded-full" style={{ background: "#febc2e" }} />
          <div className="w-3 h-3 rounded-full" style={{ background: "#28c840" }} />
        </div>
        <span
          className="text-[11px] font-medium ml-auto mr-auto"
          style={{
            color: "rgba(255,255,255,0.25)",
            fontFamily: "ui-monospace, monospace",
            letterSpacing: "0.02em",
          }}
        >
          {title}
        </span>
      </div>

      {children}
    </div>
  );
}