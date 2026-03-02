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

export const Route = createFileRoute("/api/messages/cancel")({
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
            { error: "Internal key not configured" },
            { status: 500 }
          );
        }

        // Find all processing messages in this project
        const processingMessages = await convex.query(
          api.system.getProcessingMessages,
          {
            internalKey,
            projectId: projectId as Id<"projects">,
          }
        );

        if (processingMessages.length === 0) {
          return Response.json({ success: true, cancelled: false });
        }

        // Cancel all processing messages
        const cancelledIds = await Promise.all(
          processingMessages.map(async (msg) => {
            await inngest.send({
              name: "message/cancel",
              data: {
                messageId: msg._id,
              },
            });

            await convex.mutation(api.system.updateMessageStatus, {
              internalKey,
              messageId: msg._id,
              status: "cancelled",
            });

            return msg._id;
          })
        );

        return Response.json({
          success: true,
          cancelled: true,
          messageIds: cancelledIds,
        });
      },
    },
  },
});
