import { jest } from "@jest/globals";
import Anthropic from "@anthropic-ai/sdk";

const create = jest.fn();

// Keep the real error classes so instanceof checks are exercised.
class MockAnthropic {
  messages = { create };
}
for (const name of [
  "APIConnectionError",
  "AuthenticationError",
  "PermissionDeniedError",
  "NotFoundError",
  "RateLimitError",
  "InternalServerError",
]) {
  MockAnthropic[name] = Anthropic[name];
}

jest.unstable_mockModule("@anthropic-ai/sdk", () => ({ default: MockAnthropic }));
jest.unstable_mockModule("@/auth", () => ({ auth: jest.fn() }));
jest.unstable_mockModule("@/lib/prisma", () => ({
  prisma: { category: { findMany: jest.fn() } },
}));

const { auth } = await import("@/auth");
const { prisma } = await import("@/lib/prisma");
const { parseRecipe } = await import("@/app/actions/parseRecipe");

const RECIPE = {
  title: "Toast",
  categoryId: 1,
  servings: "",
  notes: "",
  ingredientGroups: [
    { name: "", ingredients: [{ amount: "1", unit: "slice", name: "bread", note: "" }] },
  ],
  instructionGroups: [
    { name: "", instructions: [{ text: "Toast the bread.", subSteps: [] }] },
  ],
};

const reply = (text, stop_reason = "end_turn") => ({
  id: "msg_test",
  stop_reason,
  content: [
    { type: "thinking", thinking: "", signature: "sig" },
    { type: "text", text },
  ],
});

let errorSpy;

beforeEach(() => {
  jest.clearAllMocks();
  errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  auth.mockResolvedValue({ user: { role: "ADMIN" } });
  prisma.category.findMany.mockResolvedValue([{ id: 1, name: "Breakfast" }]);
});

afterEach(() => errorSpy.mockRestore());

test("sends a request Sonnet 5.6 accepts", async () => {
  create.mockResolvedValue(reply(JSON.stringify(RECIPE)));
  await parseRecipe("toast");

  const params = create.mock.calls[0][0];
  expect(params).toMatchObject({
    model: "claude-sonnet-5-6",
    thinking: { type: "adaptive" },
    output_config: { effort: "low" },
  });
  for (const key of ["temperature", "top_p", "top_k", "tool_choice"]) {
    expect(params).not.toHaveProperty(key);
  }
  expect(params.messages.at(-1).role).toBe("user");
});

test("reads the text block when a thinking block comes first", async () => {
  create.mockResolvedValue(reply(JSON.stringify(RECIPE)));
  expect(await parseRecipe("toast")).toEqual({ recipe: RECIPE });
});

test.each([
  ["max_tokens", /too long/],
  ["refusal", /declined/],
])("reports and logs stop_reason %s", async (stopReason, message) => {
  create.mockResolvedValue(reply('{"title":', stopReason));
  expect((await parseRecipe("toast")).error).toMatch(message);
  expect(errorSpy).toHaveBeenCalled();
});

test.each([
  [401, /API key/],
  [404, /model isn't available/],
  [429, /rate limiting/],
  [529, /temporarily unavailable/],
  [400, /server logs/],
])("reports and logs an HTTP %i API error", async (status, message) => {
  create.mockRejectedValue(
    Anthropic.APIError.generate(status, { error: {} }, "failed", new Headers()),
  );
  expect((await parseRecipe("toast")).error).toMatch(message);
  expect(errorSpy).toHaveBeenCalled();
});

test("reports a connection failure", async () => {
  create.mockRejectedValue(new Anthropic.APIConnectionError({ message: "offline" }));
  expect((await parseRecipe("toast")).error).toMatch(/Couldn't reach/);
});

test.each(["not json", "{}", "null"])("returns an error for bad output: %s", async (text) => {
  create.mockResolvedValue(reply(text));
  expect(await parseRecipe("toast")).toEqual({ error: expect.any(String) });
});

test("does not call the API for non-admins", async () => {
  auth.mockResolvedValue({ user: { role: "USER" } });
  expect((await parseRecipe("toast")).error).toMatch(/Only admins/);
  expect(create).not.toHaveBeenCalled();
});
