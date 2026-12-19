import { notFound } from "next/navigation";
import { ResultPreview } from "../../features/story/result-preview";

export default function Page() {
  if (process.env.NODE_ENV === "production" && process.env.EN66_ENABLE_QA !== "1") {
    notFound();
  }
  return <ResultPreview />;
}
