import { anthropic } from "@ai-sdk/anthropic";
import { createFileRoute } from "@tanstack/react-router";
import { generateText, Output } from "ai";
import { z } from "zod";
import { getToken } from "@/lib/auth-server";
import { getFirecrawl } from "@/lib/firecrawl";

const quickEditSchema = z.object({
  editedCode: z
    .string()
    .describe("The edited version of selected code based on instruction"),
});

const URL_REGEX = /https?:\/\/[^\s)\]]+/g;

const QUICK_EDIT_PROMPT = `You are a code editing assistant. Edit selected code based on user's instruction.

<context>
<selected_code>
{selectedCode}
</selected_code>
<full_code_context>
{fullCode}
</full_code_context>
</context>

{documentation}

<instruction>
{instruction}
</instruction>

<instructions>
Return ONLY the edited version of the selected code.
Maintain the same indentation level as the original.
Do not include any explanations or comments unless requested.
If the instruction is unclear or cannot be applied, return the original code unchanged.
</instructions>`;

export const Route = createFileRoute("/api/quick-edit")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const token = await getToken();
          const userId = token || "";
          const { selectedCode, fullCode, instruction } = await request.json();

          if (!userId) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
          }

          if (!selectedCode) {
            return Response.json(
              { error: "Selected code is required" },
              { status: 400 }
            );
          }

          if (!instruction) {
            return Response.json(
              { error: "Instruction is required" },
              { status: 400 }
            );
          }

          const urls: string[] = instruction.match(URL_REGEX) || [];
          let documentationContext = "";

          if (urls.length > 0) {
            const scrapedResults = await Promise.all(
              urls.map(async (url) => {
                try {
                  const result = await getFirecrawl().scrape(url, {
                    formats: ["markdown"],
                  });

                  if (result.markdown) {
                    return `<doc url="${url}">\n${result.markdown}\n</doc>`;
                  }

                  return null;
                } catch {
                  return null;
                }
              })
            );

            const validResults = scrapedResults.filter(Boolean);

            if (validResults.length > 0) {
              documentationContext = `<documentation>\n${validResults.join("\n\n")}\n</documentation>`;
            }
          }

          const prompt = QUICK_EDIT_PROMPT.replace(
            "{selectedCode}",
            selectedCode
          )
            .replace("{fullCode}", fullCode || "")
            .replace("{instruction}", instruction)
            .replace("{documentation}", documentationContext);

          const { output } = await generateText({
            model: anthropic("claude-3-7-sonnet-20250219"),
            output: Output.object({ schema: quickEditSchema }),
            prompt,
          });

          return Response.json({ editedCode: output.editedCode });
        } catch (error) {
          console.error("Edit error:", error);
          return Response.json(
            { error: "Failed to generate edit" },
            { status: 500 }
          );
        }
      },
    },
  },
});
