import { anthropic } from "@ai-sdk/anthropic";
import { createFileRoute } from "@tanstack/react-router";
import { generateText, Output } from "ai";
import { z } from "zod";

import { getToken } from "@/lib/auth-server";

const suggestionSchema = z.object({
  suggestion: z
    .string()
    .describe(
      "The code to insert at cursor, or empty string if no completion needed"
    ),
});

const SUGGESTION_PROMPT = `You are a code suggestion assistant.

<context>
<file_name>{fileName}</file_name>
<previous_lines>
{previousLines}
</previous_lines>
<current_line number="{lineNumber}">{currentLine}</current_line>
<before_cursor>{textBeforeCursor}</before_cursor>
<after_cursor>{textAfterCursor}</after_cursor>
<next_lines>
{nextLines}
</next_lines>
<full_code>
{code}
</full_code>
</context>

<instructions>
Follow these steps IN ORDER:

1. First, look at next_lines. If next_lines contains ANY code, check if it continues from where the cursor is. If it does, return empty string immediately - code is already written.

2. Check if before_cursor ends with a complete statement (;, }, )). If yes, return empty string.

3. Only if steps 1 and 2 don't apply: suggest what should be typed at the cursor position, using context from full_code.

Your suggestion is inserted immediately after the cursor, so never suggest code that's already in the file.
</instructions>`;

export const Route = createFileRoute("/api/suggestion")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const token = await getToken();
          const userId = token || "";

          if (!userId) {
            return Response.json({ error: "Unauthorized" }, { status: 403 });
          }

          const {
            fileName,
            code,
            currentLine,
            previousLines,
            textBeforeCursor,
            textAfterCursor,
            nextLines,
            lineNumber,
          } = await request.json();

          if (!code) {
            return Response.json(
              { error: "Code is required" },
              { status: 400 }
            );
          }

          const prompt = SUGGESTION_PROMPT.replace("{fileName}", fileName)
            .replace("{code}", code)
            .replace("{currentLine}", currentLine)
            .replace("{previousLines}", previousLines || "")
            .replace("{textBeforeCursor}", textBeforeCursor)
            .replace("{textAfterCursor}", textAfterCursor)
            .replace("{nextLines}", nextLines || "")
            .replace("{lineNumber}", lineNumber.toString());

          const { output } = await generateText({
            model: anthropic("claude-3-7-sonnet-20250219"),
            output: Output.object({ schema: suggestionSchema }),
            prompt,
          });

          return Response.json({ suggestion: output.suggestion });
        } catch (error) {
          console.error("Suggestion error: ", error);
          return Response.json(
            { error: "Failed to generate suggestion" },
            { status: 500 }
          );
        }
      },
    },
  },
});
