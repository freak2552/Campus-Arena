import type { ReactNode } from "react";

import PeerShell from "@/components/student/peer-to-peer/PeerShell";

// Shared header and tabs for every Peer-to-Peer page
export default function PeerToPeerLayout({ children }: { children: ReactNode }) {
  return <PeerShell>{children}</PeerShell>;
}
