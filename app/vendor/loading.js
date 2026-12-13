import { PageSkeleton } from "@/components/dashboard/page-skeleton";

// Streams in while the page below loads, so moving between dashboard pages feels instant.
export default function Loading() {
  return <PageSkeleton />;
}
