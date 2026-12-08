import PeerFeed from "@/components/student/peer-to-peer/PeerFeed";

// /student/peer-to-peer/my-doubts -> doubts the student asked
export default function MyDoubtsPage() {
  return <PeerFeed view="mine" />;
}
