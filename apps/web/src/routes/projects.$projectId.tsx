import type { Id } from "@cursor-clone/backend/convex/_generated/dataModel";
import { createFileRoute } from "@tanstack/react-router";
import { ProjectIdLayout } from "@/modules/projects/components/project-id-layout";
import { ProjectIdView } from "@/modules/projects/components/project-id-view";

export const Route = createFileRoute("/projects/$projectId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { projectId } = Route.useParams();
  return (
    <ProjectIdLayout projectId={projectId as Id<"projects">}>
      <ProjectIdView projectId={projectId as Id<"projects">} />
    </ProjectIdLayout>
  );
}
