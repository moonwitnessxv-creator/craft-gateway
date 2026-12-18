// Set both variables to "full" before building the full dashboard and running its server.
// The API gate always uses the private runtime setting, independently of the browser bundle.
export function isSlimProfile(): boolean {
  return process.env.CRAFT_PROFILE !== "full";
}

export const SLIM_DASHBOARD = process.env.NEXT_PUBLIC_CRAFT_PROFILE !== "full";

// Match complete path segments only. Provider protocols, client tools, inference and
// dashboard management remain available, including /api/v1 and /api/v1beta.
const OPTIONAL_PATHS = new Set([
  "/a2a",
  "/api/a2a",
  "/api/acp",
  "/api/agent-skills",
  "/api/cli-tools",
  "/api/conductor",
  "/api/cursor-cli",
  "/api/gamification",
  "/api/github-skills",
  "/api/issue-agent",
  "/api/launch",
  "/api/mcp",
  "/api/plugins",
  "/api/radar",
  "/api/settings/cli-versions",
  "/api/settings/local-corpus",
  "/api/settings/mitm",
  "/api/settings/notion",
  "/api/settings/obsidian",
  "/api/services",
  "/api/skills",
  "/api/sync/cloud",
  "/api/sync/initialize",
  "/api/telegram",
  "/api/tools/agent-bridge",
  "/api/tools/traffic-inspector",
  "/api/tunnels",
  "/api/version-manager",
  "/api/vnc-session",
  "/dashboard/a2a",
  "/dashboard/acp-agents",
  "/dashboard/agent-skills",
  "/dashboard/audit/a2a",
  "/dashboard/audit/mcp",
  "/dashboard/cli-agents",
  "/dashboard/cli-code",
  "/dashboard/cloud-agents",
  "/dashboard/conductor",
  "/dashboard/gamification",
  "/dashboard/leaderboard",
  "/dashboard/profile",
  "/dashboard/tokens",
  "/dashboard/mcp",
  "/dashboard/omni-skills",
  "/dashboard/orchestration",
  "/dashboard/plugins",
  "/dashboard/providers/services",
  "/dashboard/radar",
  "/dashboard/tools/agent-bridge",
  "/dashboard/tools/traffic-inspector",
]);

export function isOptionalCraftPath(pathname: string): boolean {
  const path = pathname.toLowerCase();
  if (path.startsWith("/api/v1/") || path.startsWith("/api/v1beta/")) return false;
  // The deepest gated route has three segments.
  const segments = path.split("/", 4);
  for (let i = 2; i <= segments.length; i++) {
    if (OPTIONAL_PATHS.has(segments.slice(0, i).join("/"))) return true;
  }
  return false;
}
