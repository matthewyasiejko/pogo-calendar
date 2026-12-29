import { createServer as createHttpServer } from "node:http";
import { createServer as createViteServer } from "vite";
import { isStatusStale, readRefreshStatus, runRefresh } from "./refresh";

async function main(): Promise<void> {
  const vite = await createViteServer({
    define: { "import.meta.env.LOCAL_REFRESH": JSON.stringify(true) },
    server: { middlewareMode: true },
    appType: "spa",
  });
  const basePath = vite.config.base.endsWith("/")
    ? vite.config.base
    : `${vite.config.base}/`;
  const refreshPath = `${basePath}api/refresh`;

  try {
    const status = await readRefreshStatus();
    if (isStatusStale(status)) {
      console.log(
        "Refresh status is over 24 hours old; refreshing on startup.",
      );
      await runRefresh();
    }
  } catch (error) {
    await vite.close();
    throw error;
  }

  const server = createHttpServer((request, response) => {
    const requestUrl = new URL(
      request.url ?? "/",
      `http://${request.headers.host ?? "localhost"}`,
    );
    if (request.method === "POST" && requestUrl.pathname === refreshPath) {
      runRefresh({ force: true })
        .then((status) => {
          response.writeHead(200, { "Content-Type": "application/json" });
          response.end(JSON.stringify(status));
        })
        .catch((error: unknown) => {
          const message =
            error instanceof Error ? error.message : String(error);
          response.writeHead(500, { "Content-Type": "application/json" });
          response.end(JSON.stringify({ error: message }));
        });
      return;
    }

    vite.middlewares(request, response, (error?: Error) => {
      if (error) {
        console.error(error);
        if (!response.headersSent) response.writeHead(500);
        response.end("Internal server error");
      } else if (!response.writableEnded) {
        response.writeHead(404);
        response.end("Not found");
      }
    });
  });

  const port = Number(process.env.PORT ?? 4173);
  server.on("error", (error: Error) => {
    console.error(error);
    process.exitCode = 1;
    void vite.close();
  });
  server.on("close", () => {
    void vite.close();
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`pogo-calendar running at http://127.0.0.1:${port}${basePath}`);
  });
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
