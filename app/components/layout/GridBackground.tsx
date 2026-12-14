interface GridBackgroundProps {
  children: React.ReactNode;
}

export function GridBackground({ children }: GridBackgroundProps) {
  return (
    <div
      className="min-h-dvh w-full flex flex-col"
      style={{
        backgroundColor: "var(--grid-bg)",
        backgroundImage: `
          linear-gradient(var(--grid-line) 1px, transparent 1px),
          linear-gradient(90deg, var(--grid-line) 1px, transparent 1px),
          linear-gradient(var(--grid-line-fine) 0.5px, transparent 0.5px),
          linear-gradient(90deg, var(--grid-line-fine) 0.5px, transparent 0.5px)
        `,
        backgroundSize: `
          50px 50px,
          50px 50px,
          10px 10px,
          10px 10px
        `,
      }}
    >
      {children}
    </div>
  );
}
