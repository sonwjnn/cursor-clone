import { api } from "@cursor-clone/backend/convex/_generated/api";
// import { env } from "@cursor-clone/env/server";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getToken } from "@/lib/auth-server";
import { convex } from "@/lib/convex-client";
import { inngest } from "@/lib/inngest/client";

const requestSchema = z.object({
  url: z.url(),
});

const GITHUB_URL_REGEX = /github\.com\/([^/]+)\/([^/]+)/;
const GIT_SUFFIX_REGEX = /\.git$/;

function parseGitHubUrl(url: string) {
  const match = url.match(GITHUB_URL_REGEX);
  if (!match) {
    throw new Error("Invalid GitHub URL");
  }

  return { owner: match[1], repo: match[2].replace(GIT_SUFFIX_REGEX, "") };
}

export const Route = createFileRoute("/api/github/import")({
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

        const body = await request.json();
        const { url } = requestSchema.parse(body);

        const { owner, repo } = parseGitHubUrl(url);

        // TODO: Add GitHub OAuth token check when Better Auth is configured
        // const githubToken = await getGitHubToken(userId);
        // if (!githubToken) {
        //   return Response.json(
        //     { error: "GitHub not connected. Please reconnect your GitHub account." },
        //     { status: 400 }
        //   );
        // }

        const internalKey = process.env.CONVEX_INTERNAL_KEY;

        if (!internalKey) {
          return Response.json(
            { error: "Server configuration error" },
            { status: 500 }
          );
        }

        const projectId = await convex.mutation(api.system.createProject, {
          internalKey,
          name: repo,
          ownerId: userId,
        });

        const event = await inngest.send({
          name: "github/import.repo",
          data: {
            owner,
            repo,
            projectId,
            githubToken: "", // TODO: Get from user's OAuth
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
