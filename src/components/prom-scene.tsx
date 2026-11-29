import type { ReactNode } from "react";

/** Decorative layers are hidden from assistive technology; content stays semantic. */
export function PromScene({ children }: { children: ReactNode }) {
  return <main className="prom-screen"><div className="prom-backdrop" aria-hidden="true" /><div className="prom-shade" aria-hidden="true" /><div className="ambient-lights" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span></div>{children}</main>;
}
