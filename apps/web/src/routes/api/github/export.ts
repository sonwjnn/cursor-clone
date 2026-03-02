// import { env } from "@cursor-clone/env/server";

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getToken } from "@/lib/auth-server";
import { inngest } from "@/lib/inngest/client";

const requestSchema = z.object({
  projectId: z.string(),
  repoName: z.string().min(1).max(100),
  visibility: z.enum(["public", "private"]).default("private"),
  description: z.string().max(350).optional(),
});

export const Route = createFileRoute("/api/github/export")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = await getToken();
        const userId = token || "";

        if (!userId) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        // TODO: Add pro plan check when subscription system is implemented
        // const hasPro = session.user?.plan === "pro";
        // if (!hasPro) {
        //   return Response.json({ error: "Pro plan required" }, { status: 403 });
        // }

        // TODO: Add GitHub OAuth token check when Better Auth is configured
        // const githubToken = await getGitHubToken(userId);
        // if (!githubToken) {
        //   return Response.json(
        //     { error: "GitHub not connected. Please reconnect your GitHub account." },
        //     { status: 400 }
        //   );
        // }

        const body = await request.json();
        const { projectId, repoName, visibility, description } =
          requestSchema.parse(body);

        const internalKey = process.env.CONVEX_INTERNAL_KEY;

        if (!internalKey) {
          return Response.json(
            { error: "Server configuration error" },
            { status: 500 }
          );
        }

        const event = await inngest.send({
          name: "github/export.repo",
          data: {
            projectId,
            repoName,
            visibility,
            description,
            githubToken: "", // TODO: Get from user's OAuth
            internalKey,
          },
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
