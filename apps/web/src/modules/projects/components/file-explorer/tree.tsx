import type {
  Doc,
  Id,
} from "@cursor-clone/backend/convex/_generated/dataModel";
import { FileIcon, FolderIcon } from "@react-symbols/icons/utils";
import { ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useEditor } from "@/modules/editor/hooks/use-editor";
import {
  useCreateFile,
  useCreateFolder,
  useDeleteFile,
  useFolderContents,
  useRenameFile,
} from "@/modules/projects/hooks/use-files";
import { getItemPadding } from "./constants";
import { CreateInput } from "./create-input";
import { LoadingRow } from "./loading-row";
import { RenameInput } from "./rename-input";
import { TreeItemWrapper } from "./tree-item-wrapper";

export const Tree = ({
  item,
  level = 0,
  projectId,
}: {
  item: Doc<"files">;
  level?: number;
  projectId: Id<"projects">;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [creating, setCreating] = useState<"file" | "folder" | null>(null);

  const renameFile = useRenameFile();
  const deleteFile = useDeleteFile();
  const createFile = useCreateFile();
  const createFolder = useCreateFolder();

  const { openFile, closeTab, activeTabId } = useEditor(projectId);

  const folderContents = useFolderContents({
    projectId,
    parentId: item._id,
    enabled: item.type === "folder" && isOpen,
  });

  const handleRename = (newName: string) => {
    setIsRenaming(false);

    if (newName === item.name) {
      return;
    }

    renameFile({ id: item._id, newName });
  };

  const handleCreate = (name: string) => {
    setCreating(null);

    if (creating === "file") {
      createFile({
        projectId,
        name,
        content: "",
        parentId: item._id,
      });
    } else {
      createFolder({
        projectId,
        name,
        parentId: item._id,
      });
    }
  };

  const startCreating = (type: "file" | "folder") => {
    setIsOpen(true);
    setCreating(type);
  };

  if (item.type === "file") {
    const fileName = item.name;
    const isActive = activeTabId === item._id;

    if (isRenaming) {
      return (
        <RenameInput
          defaultValue={fileName}
          level={level}
          onCancel={() => setIsRenaming(false)}
          onSubmit={handleRename}
          type="file"
        />
      );
    }

    return (
      <TreeItemWrapper
        isActive={isActive}
        item={item}
        level={level}
        onClick={() => openFile(item._id, { pinned: false })}
        onDelete={() => {
          closeTab(item._id);
          deleteFile({ id: item._id });
        }}
        onDoubleClick={() => openFile(item._id, { pinned: true })}
        onRename={() => setIsRenaming(true)}
      >
        <FileIcon autoAssign className="size-4" fileName={fileName} />
        <span className="truncate text-sm">{fileName}</span>
      </TreeItemWrapper>
    );
  }

  const folderName = item.name;

  const folderRender = (
    <>
      <div className="flex items-center gap-0.5">
        <ChevronRightIcon
          className={cn(
            "size-4 shrink-0 text-muted-foreground",
            isOpen && "rotate-90"
          )}
        />
        <FolderIcon className="size-4" folderName={folderName} />
      </div>
      <span className="truncate text-sm">{folderName}</span>
    </>
  );

  if (creating) {
    return (
      <>
        <button
          className="group flex h-5.5 w-full items-center gap-1 hover:bg-accent/30"
          onClick={() => setIsOpen((value) => !value)}
          style={{ paddingLeft: getItemPadding(level, false) }}
          type="button"
        >
          {folderRender}
        </button>
        {isOpen && (
          <>
            {folderContents === undefined && <LoadingRow level={level + 1} />}
            <CreateInput
              level={level + 1}
              onCancel={() => setCreating(null)}
              onSubmit={handleCreate}
              type={creating}
            />
            {folderContents?.map((subItem) => (
              <Tree
                item={subItem}
                key={subItem._id}
                level={level + 1}
                projectId={projectId}
              />
            ))}
          </>
        )}
      </>
    );
  }

  if (isRenaming) {
    return (
      <>
        <RenameInput
          defaultValue={folderName}
          isOpen={isOpen}
          level={level}
          onCancel={() => setIsRenaming(false)}
          onSubmit={handleRename}
          type="folder"
        />
        {isOpen && (
          <>
            {folderContents === undefined && <LoadingRow level={level + 1} />}
            {folderContents?.map((subItem) => (
              <Tree
                item={subItem}
                key={subItem._id}
                level={level + 1}
                projectId={projectId}
              />
            ))}
          </>
        )}
      </>
    );
  }

  return (
    <>
      <TreeItemWrapper
        item={item}
        level={level}
        onClick={() => setIsOpen((value) => !value)}
        onCreateFile={() => startCreating("file")}
        onCreateFolder={() => startCreating("folder")}
        onDelete={() => {
          deleteFile({ id: item._id });
        }}
        onRename={() => setIsRenaming(true)}
      >
        {folderRender}
      </TreeItemWrapper>
      {isOpen && (
        <>
          {folderContents === undefined && <LoadingRow level={level + 1} />}
          {folderContents?.map((subItem) => (
            <Tree
              item={subItem}
              key={subItem._id}
              level={level + 1}
              projectId={projectId}
            />
          ))}
        </>
      )}
    </>
  );
};
