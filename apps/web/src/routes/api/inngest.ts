import { createFileRoute } from "@tanstack/react-router";

// TODO: Implement full Inngest handler setup
// This requires importing and registering the Inngest functions
export const Route = createFileRoute("/api/inngest")({
  server: {
    handlers: {
      GET: async () => {
        return await Response.json({ message: "Inngest health check" });
      },
      POST: async () => {
        return await Response.json({ message: "Inngest endpoint" });
      },
    },
  },
});
