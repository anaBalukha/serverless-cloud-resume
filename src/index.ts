interface Env {
  ASSETS: Fetcher;
  resume_analytics: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        status: "ok",
        service: "serverless-cloud-resume",
      });
    }

    if (url.pathname === "/api/visitors") {
      if (request.method !== "GET") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      try {
        await env.resume_analytics
          .prepare("UPDATE visitor_counter SET count = count + 1 WHERE id = 1")
          .run();

        const result = await env.resume_analytics
          .prepare("SELECT count FROM visitor_counter WHERE id = 1")
          .first<{ count: number }>();

        return Response.json({
          visits: result?.count ?? 0,
        });
      } catch (error) {
        console.error("Visitor counter error:", error);

        return Response.json(
          { error: "Unable to retrieve visitor count" },
          { status: 500 },
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
