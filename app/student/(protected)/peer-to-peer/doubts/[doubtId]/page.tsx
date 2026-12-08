import PeerDoubtDetail from "@/components/student/peer-to-peer/PeerDoubtDetail";

// /student/peer-to-peer/doubts/[doubtId]
export default async function PeerDoubtPage({
  params,
}: {
  params: Promise<{ doubtId: string }>;
}) {
  const { doubtId } = await params;

  return <PeerDoubtDetail doubtId={doubtId} />;
}
