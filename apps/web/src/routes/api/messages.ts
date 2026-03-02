import { api } from "@cursor-clone/backend/convex/_generated/api";
import type { Id } from "@cursor-clone/backend/convex/_generated/dataModel";
import { env } from "@cursor-clone/env/web";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getToken } from "@/lib/auth-server";
import { convex } from "@/lib/convex-client";
import { inngest } from "@/lib/inngest/client";

const requestSchema = z.object({
  conversationId: z.string(),
  message: z.string(),
});

export const Route = createFileRoute("/api/messages")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = await getToken();

        // TODO: Extract userId from token when Better Auth session is properly configured
        // For now, using a placeholder approach - token should be decoded to get userId
        const userId = token || "";

        if (!userId) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const internalKey = env.CONVEX_INTERNAL_KEY;

        if (!internalKey) {
          return Response.json(
            { error: "Internal key not configured" },
            { status: 500 }
          );
        }

        const body = await request.json();
        const { conversationId, message } = requestSchema.parse(body);

        // Call convex mutation, query
        const conversation = await convex.query(
          api.system.getConversationById,
          {
            internalKey,
            conversationId: conversationId as Id<"conversations">,
          }
        );

        if (!conversation) {
          return Response.json(
            { error: "Conversation not found" },
            { status: 404 }
          );
        }

        const projectId = conversation.projectId;

        // Find all processing messages in this project
        const processingMessages = await convex.query(
          api.system.getProcessingMessages,
          {
            internalKey,
            projectId,
          }
        );

        if (processingMessages.length > 0) {
          // Cancel all processing messages
          await Promise.all(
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
            })
          );
        }

        // Create user message
        await convex.mutation(api.system.createMessage, {
          internalKey,
          conversationId: conversationId as Id<"conversations">,
          projectId,
          role: "user",
          content: message,
        });

        // Create assistant message placeholder with processing status
        const assistantMessageId = await convex.mutation(
          api.system.createMessage,
          {
            internalKey,
            conversationId: conversationId as Id<"conversations">,
            projectId,
            role: "assistant",
            content: "",
            status: "processing",
          }
        );

        // Trigger Inngest to process message
        const event = await inngest.send({
          name: "message/sent",
          data: {
            messageId: assistantMessageId,
            conversationId,
            projectId,
            message,
          },
        });

        return Response.json({
          success: true,
          eventId: event.ids[0],
          messageId: assistantMessageId,
        });
      },
    },
  },
});
