import { Hero } from "@/components/marketing/hero";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";
import { WorkflowStages } from "@/components/marketing/workflow-stages";

export default function Home() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-360 px-6 max-sm:px-4">
      <SiteHeader />
      <Hero />
      <WorkflowStages />
      <SiteFooter />
    </main>
  );
}
