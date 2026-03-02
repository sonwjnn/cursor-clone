import { SparkleIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa";
import {
  adjectives,
  animals,
  colors,
  uniqueNamesGenerator,
} from "unique-names-generator";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useCreateProject } from "@/modules/projects/hooks/use-projects";
import { ProjectsCommandDialog } from "./projects-command-dialog";
import { ProjectsList } from "./projects-list";

export const ProjectsView = () => {
  const createProject = useCreateProject();

  const [commandDialogOpen, setCommandDialogOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandDialogOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <ProjectsCommandDialog
        onOpenChange={setCommandDialogOpen}
        open={commandDialogOpen}
      />
      <div className="flex min-h-screen flex-col items-center justify-center bg-sidebar p-6 md:p-16">
        <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-4">
          <div className="flex w-full items-center justify-between gap-4">
            <div className="group/logo flex w-full items-center gap-2">
              <img alt="Cursor Clone" height={32} src="/logo.svg" width={32} />
              <h1 className="font-semibold text-4xl md:text-5xl">
                Cursor Clone
              </h1>
            </div>
          </div>

          <div className="flex w-full flex-col gap-4">
            <div className="grid grid-cols-2 gap-2">
              <Button
                className="flex h-full flex-col items-start justify-start gap-6 rounded-none border bg-background p-4"
                onClick={() => {
                  const projectName = uniqueNamesGenerator({
                    dictionaries: [adjectives, animals, colors],
                    separator: "-",
                    length: 3,
                  });

                  createProject({
                    name: projectName,
                  });
                }}
                variant="outline"
              >
                <div className="flex w-full items-center justify-between">
                  <SparkleIcon className="size-4" />
                  <Kbd className="border bg-accent">⌘J</Kbd>
                </div>
                <div>
                  <span className="text-sm">New</span>
                </div>
              </Button>
              <Button
                className="flex h-full flex-col items-start justify-start gap-6 rounded-none border bg-background p-4"
                onClick={() => {
                  // TODO: Implement import project
                }}
                variant="outline"
              >
                <div className="flex w-full items-center justify-between">
                  <FaGithub className="size-4" />
                  <Kbd className="border bg-accent">⌘I</Kbd>
                </div>
                <div>
                  <span className="text-sm">Import</span>
                </div>
              </Button>
            </div>

            <ProjectsList onViewAll={() => setCommandDialogOpen(true)} />
          </div>
        </div>
      </div>
    </>
  );
};
