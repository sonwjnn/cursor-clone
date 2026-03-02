import { api } from "@cursor-clone/backend/convex/_generated/api";
// import { env } from "@cursor-clone/env/server";
import { createFileRoute } from "@tanstack/react-router";
import {
  adjectives,
  animals,
  colors,
  uniqueNamesGenerator,
} from "unique-names-generator";
import { z } from "zod";
import { getToken } from "@/lib/auth-server";
import { convex } from "@/lib/convex-client";
import { inngest } from "@/lib/inngest/client";

const DEFAULT_CONVERSATION_TITLE = "New conversation";

const requestSchema = z.object({
  prompt: z.string().min(1),
});

export const Route = createFileRoute("/api/projects/create-with-prompt")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = await getToken();
        const userId = token || "";

        if (!userId) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const internalKey = process.env.CONVEX_INTERNAL_KEY;

        if (!internalKey) {
          return Response.json(
            { error: "Internal key not configured" },
            { status: 500 }
          );
        }

        const body = await request.json();
        const { prompt } = requestSchema.parse(body);

        // Generate a random project name
        const projectName = uniqueNamesGenerator({
          dictionaries: [adjectives, animals, colors],
          separator: "-",
          length: 3,
        });

        // Create project and conversation together
        const { projectId, conversationId } = await convex.mutation(
          api.system.createProjectWithConversation,
          {
            internalKey,
            projectName,
            conversationTitle: DEFAULT_CONVERSATION_TITLE,
            ownerId: userId,
          }
        );

        // Create user message
        await convex.mutation(api.system.createMessage, {
          internalKey,
          conversationId,
          projectId,
          role: "user",
          content: prompt,
        });

        // Create assistant message placeholder with processing status
        const assistantMessageId = await convex.mutation(
          api.system.createMessage,
          {
            internalKey,
            conversationId,
            projectId,
            role: "assistant",
            content: "",
            status: "processing",
          }
        );

        // Trigger Inngest to process message
        await inngest.send({
          name: "message/sent",
          data: {
            messageId: assistantMessageId,
            conversationId,
            projectId,
            message: prompt,
          },
        });

        return Response.json({ projectId });
      },
    },
  },
});
