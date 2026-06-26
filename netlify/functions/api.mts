import type { Config, Context } from "@netlify/functions";

export default async (request: Request, _context: Context) => {
  const { app } = await import("../../server/app.js");
  return app.fetch(request);
};

export const config: Config = {
  path: "/api/*",
  excludedPath: "/api/course-build-background",
};
