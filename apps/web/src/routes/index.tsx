import { createFileRoute } from "@tanstack/react-router";
import { ProjectsView } from "@/modules/projects/components/projects-view";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <ProjectsView />;
}
