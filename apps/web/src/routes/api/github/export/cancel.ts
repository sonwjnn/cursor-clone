import { api } from "@cursor-clone/backend/convex/_generated/api";
import type { Id } from "@cursor-clone/backend/convex/_generated/dataModel";
// import { env } from "@cursor-clone/env/server";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getToken } from "@/lib/auth-server";
import { convex } from "@/lib/convex-client";
import { inngest } from "@/lib/inngest/client";

const requestSchema = z.object({
  projectId: z.string(),
});

export const Route = createFileRoute("/api/github/export/cancel")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = await getToken();
        const userId = token || "";

        if (!userId) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { projectId } = requestSchema.parse(body);

        const internalKey = process.env.CONVEX_INTERNAL_KEY;

        if (!internalKey) {
          return Response.json(
            { error: "Server configuration error" },
            { status: 500 }
          );
        }

        const event = await inngest.send({
          name: "github/export.cancel",
          data: {
            projectId,
          },
        });

        // Update status to cancelled
        await convex.mutation(api.system.updateExportStatus, {
          internalKey,
          projectId: projectId as Id<"projects">,
          status: "cancelled",
          repoUrl: "",
        });

        return Response.json({
          success: true,
          projectId,
          eventId: event.ids[0],
        });
      },
    },
  },
});
