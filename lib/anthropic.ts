import "server-only";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

// Default is Opus - the most capable model. Receipt/photo reads are cheap in
// absolute terms (a few thousand tokens each) so this isn't worth downgrading
// unless you want to; set ANTHROPIC_RECEIPT_MODEL=claude-haiku-4-5 for a
// cheaper/faster read.
const MODEL = process.env.ANTHROPIC_RECEIPT_MODEL || "claude-opus-4-8";

export type ParsedReceiptItem = { name: string; quantity: string | null };

function itemsTool(name: string, description: string): Anthropic.Tool {
  return {
    name,
    description,
    input_schema: {
      type: "object",
      properties: {
        items: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: {
                type: "string",
                description: "Cleaned-up item name (e.g. 'Whole Milk' not 'WHL MLK 1GAL')",
              },
              quantity: {
                type: ["string", "null"],
                description: "Quantity or size if clearly identifiable, otherwise null",
              },
            },
            required: ["name", "quantity"],
          },
        },
      },
      required: ["items"],
    },
  };
}

const RECEIPT_TOOL = itemsTool(
  "record_receipt_items",
  "Record the grocery line items read from a receipt photo."
);

const FRIDGE_TOOL = itemsTool(
  "record_fridge_items",
  "Record the food and drink items visible in a photo of a fridge, freezer, or pantry."
);

async function callVisionTool(
  imageBytes: Buffer,
  mediaType: string,
  tool: Anthropic.Tool,
  promptText: string
): Promise<ParsedReceiptItem[]> {
  const base64 = imageBytes.toString("base64");

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    tools: [tool],
    tool_choice: { type: "tool", name: tool.name },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mediaType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
              data: base64,
            },
          },
          { type: "text", text: promptText },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Claude declined to read this image");
  }

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );
  if (!toolUse) {
    throw new Error("Claude didn't return structured data");
  }

  const input = toolUse.input as { items: ParsedReceiptItem[] };
  return input.items;
}

export async function parseReceiptImage(
  imageBytes: Buffer,
  mediaType: string
): Promise<ParsedReceiptItem[]> {
  return callVisionTool(
    imageBytes,
    mediaType,
    RECEIPT_TOOL,
    "This is a photo of a grocery store receipt. Read every purchased line item and record it. Skip tax, subtotal, total, coupons, and payment lines."
  );
}

export async function parseFridgePhoto(
  imageBytes: Buffer,
  mediaType: string
): Promise<ParsedReceiptItem[]> {
  return callVisionTool(
    imageBytes,
    mediaType,
    FRIDGE_TOOL,
    "This is a photo of the inside of a fridge, freezer, or pantry. Identify each distinct food or drink item visible and record it. Only guess a quantity when it's visually obvious (e.g. a clearly countable number of eggs or bottles); otherwise leave quantity null. Don't invent items you can't actually see - skip anything hidden, blurry, or unidentifiable."
  );
}
