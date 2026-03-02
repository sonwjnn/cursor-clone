import type { Id } from "@cursor-clone/backend/convex/_generated/dataModel";
import { useEffect, useRef } from "react";
import { useFile, useUpdateFile } from "@/modules/projects/hooks/use-files";
import { useEditor } from "../hooks/use-editor";
import { CodeEditor } from "./code-editor";
import { FileBreadcrumbs } from "./file-breadcrumbs";
import { TopNavigation } from "./top-navigation";

const DEBOUNCE_MS = 1500;

export const EditorView = ({ projectId }: { projectId: Id<"projects"> }) => {
  const { activeTabId } = useEditor(projectId);
  const activeFile = useFile(activeTabId);
  const updateFile = useUpdateFile();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isActiveFileBinary = !!activeFile && !!activeFile.storageId;
  const isActiveFileText = !!activeFile && !activeFile.storageId;

  // Cleanup pending debounced updates on unmount or file change
  // biome-ignore lint/correctness/useExhaustiveDependencies: <>
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [activeTabId]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center">
        <TopNavigation projectId={projectId} />
      </div>
      {activeTabId && <FileBreadcrumbs projectId={projectId} />}
      <div className="min-h-0 flex-1 bg-background">
        {!activeFile && (
          <div className="flex size-full items-center justify-center">
            <img
              alt="Cursor Clone"
              className="opacity-25"
              height={50}
              src="/logo-alt.svg"
              width={50}
            />
          </div>
        )}
        {isActiveFileText && (
          <CodeEditor
            fileName={activeFile.name}
            initialValue={activeFile.content}
            key={activeFile._id}
            onChange={(content: string) => {
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
              }

              timeoutRef.current = setTimeout(() => {
                updateFile({ id: activeFile._id, content });
              }, DEBOUNCE_MS);
            }}
          />
        )}
        {isActiveFileBinary && <p>TODO: Implement binary preview</p>}
      </div>
    </div>
  );
};
