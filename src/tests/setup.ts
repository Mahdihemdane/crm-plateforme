import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

process.env.CRM_STORAGE_MODE = "demo";
process.env.CRM_DEMO_DATA_PATH = ":memory:";
process.env.AUTH_SECRET = "test-secret-key-for-vitest-at-least-32-chars";

afterEach(() => {
  cleanup();
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/app",
  useSearchParams: () => new URLSearchParams(),
}));
