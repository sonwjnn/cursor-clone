import type { Id } from "@cursor-clone/backend/convex/_generated/dataModel";
import { FileIcon } from "@react-symbols/icons/utils";
import { XIcon } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useFile } from "@/modules/projects/hooks/use-files";
import { useEditor } from "../hooks/use-editor";

const Tab = ({
  fileId,
  isFirst,
  projectId,
}: {
  fileId: Id<"files">;
  isFirst: boolean;
  projectId: Id<"projects">;
}) => {
  const file = useFile(fileId);
  const { activeTabId, previewTabId, setActiveTab, openFile, closeTab } =
    useEditor(projectId);

  const isActive = activeTabId === fileId;
  const isPreview = previewTabId === fileId;
  const fileName = file?.name ?? "Loading...";

  return (
    <div
      aria-selected={isActive}
      className={cn(
        "group flex h-8.75 items-center gap-2 border-transparent border-x border-y pr-1.5 pl-2 text-muted-foreground hover:bg-accent/30",
        isActive &&
          "-mb-px border-x-border border-b-background bg-background text-foreground drop-shadow",
        isFirst && "border-l-transparent!"
      )}
      onClick={() => setActiveTab(fileId)}
      onDoubleClick={() => openFile(fileId, { pinned: true })}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActiveTab(fileId);
        }
      }}
      role="tab"
      tabIndex={0}
    >
      {file === undefined ? (
        <Spinner className="text-ring" />
      ) : (
        <FileIcon autoAssign className="size-4" fileName={fileName} />
      )}
      <span className={cn("whitespace-nowrap text-sm", isPreview && "italic")}>
        {fileName}
      </span>
      <button
        aria-label={`Close ${fileName}`}
        className={cn(
          "rounded-sm p-0.5 opacity-0 hover:bg-white/10 group-hover:opacity-100",
          isActive && "opacity-100"
        )}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          closeTab(fileId);
        }}
        type="button"
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  );
};

export const TopNavigation = ({ projectId }: { projectId: Id<"projects"> }) => {
  const { openTabs } = useEditor(projectId);

  return (
    <ScrollArea className="flex-1">
      <nav className="flex h-8.75 items-center border-b bg-sidebar">
        {openTabs.map((fileId, index) => (
          <Tab
            fileId={fileId}
            isFirst={index === 0}
            key={fileId}
            projectId={projectId}
          />
        ))}
      </nav>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
};
