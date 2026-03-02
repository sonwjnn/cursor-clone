import type { Id } from "@cursor-clone/backend/convex/_generated/dataModel";
import { Allotment } from "allotment";
import { useState } from "react";
import { FaGithub } from "react-icons/fa";
import { cn } from "@/lib/utils";
import { EditorView } from "@/modules/editor/components/editor-view";
import { FileExplorer } from "./file-explorer";

const MIN_SIDEBAR_WIDTH = 200;
const MAX_SIDEBAR_WIDTH = 800;
const DEFAULT_SIDEBAR_WIDTH = 350;
const DEFAULT_MAIN_SIZE = 1000;

const Tab = ({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
}) => {
  return (
    <button
      aria-pressed={isActive}
      className={cn(
        "flex h-full cursor-pointer items-center gap-2 border-r px-3 text-muted-foreground hover:bg-accent/30",
        isActive && "bg-background text-foreground"
      )}
      onClick={onClick}
      type="button"
    >
      <span className="text-sm">{label}</span>
    </button>
  );
};

export const ProjectIdView = ({ projectId }: { projectId: Id<"projects"> }) => {
  const [activeView, setActiveView] = useState<"editor" | "preview">("editor");

  return (
    <div className="flex h-full flex-col">
      <nav className="flex h-8.75 items-center border-b bg-sidebar">
        <Tab
          isActive={activeView === "editor"}
          label="Code"
          onClick={() => setActiveView("editor")}
        />
        <Tab
          isActive={activeView === "preview"}
          label="Preview"
          onClick={() => setActiveView("preview")}
        />
        <div className="flex h-full flex-1 justify-end">
          <div className="flex h-full cursor-pointer items-center gap-1.5 border-l px-3 text-muted-foreground hover:bg-accent/30">
            <FaGithub className="size-3.5" />
            <span className="text-sm">Export</span>
          </div>
        </div>
      </nav>
      <div className="relative flex-1">
        <div
          className={cn(
            "absolute inset-0",
            activeView === "editor" ? "visible" : "invisible"
          )}
        >
          <Allotment defaultSizes={[DEFAULT_SIDEBAR_WIDTH, DEFAULT_MAIN_SIZE]}>
            <Allotment.Pane
              maxSize={MAX_SIDEBAR_WIDTH}
              minSize={MIN_SIDEBAR_WIDTH}
              preferredSize={DEFAULT_SIDEBAR_WIDTH}
              snap
            >
              <FileExplorer projectId={projectId} />
            </Allotment.Pane>
            <Allotment.Pane>
              <EditorView projectId={projectId} />
            </Allotment.Pane>
          </Allotment>
        </div>
        <div
          className={cn(
            "absolute inset-0",
            activeView === "preview" ? "visible" : "invisible"
          )}
        >
          <div>Preview</div>
        </div>
      </div>
    </div>
  );
};
