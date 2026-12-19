import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { server } = require("./server.js");
const projectDir = path.dirname(fileURLToPath(import.meta.url));

let baseUrl;

beforeAll(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe("static file server", () => {
  it("serves index.html at /", async () => {
    const response = await fetch(`${baseUrl}/`);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
  });

  it("does not serve dotfiles such as .env", async () => {
    const response = await fetch(`${baseUrl}/.env.example`);
    expect(response.status).toBe(404);
    expect(await response.text()).not.toContain("GEMINI_API_KEY");
  });

  it("does not serve files outside the project folder", async () => {
    const outsideDir = await fs.mkdtemp(path.join(os.tmpdir(), "safar-test-"));
    const outsideFile = path.join(outsideDir, "secret.txt");
    await fs.writeFile(outsideFile, "outside the project");

    try {
      // %2f survives URL normalisation and only becomes "/" after decoding.
      const relativePath = path.relative(projectDir, outsideFile).split(path.sep).join("%2f");
      const response = await fetch(`${baseUrl}/${relativePath}`);
      expect(response.status).toBe(404);
      expect(await response.text()).not.toContain("outside the project");
    } finally {
      await fs.rm(outsideDir, { recursive: true, force: true });
    }
  });

  it("rejects a malformed URL without crashing", async () => {
    const response = await fetch(`${baseUrl}/%E0%A4%A`);
    expect(response.status).toBe(400);

    const followUp = await fetch(`${baseUrl}/`);
    expect(followUp.status).toBe(200);
  });
});
