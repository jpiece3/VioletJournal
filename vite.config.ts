import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";

const root = import.meta.dirname;

// In production Vercel runs middleware.ts and the files in api/. This plugin
// does the same for `npm run dev`, so one command runs the whole site.
function vercelLocal(): Plugin {
  async function toRequest(req: IncomingMessage, url: URL) {
    const chunks: Buffer[] = [];
    if (req.method !== "GET" && req.method !== "HEAD") for await (const c of req) chunks.push(c as Buffer);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
    return new Request(url, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
  }

  async function send(res: ServerResponse, response: Response) {
    res.statusCode = response.status;
    response.headers.forEach((value, key) => key !== "set-cookie" && res.setHeader(key, value));
    const cookies = response.headers.getSetCookie();
    if (cookies.length) res.setHeader("set-cookie", cookies);
    res.end(Buffer.from(await response.arrayBuffer()));
  }

  return {
    name: "vercel-local",
    configureServer(server: ViteDevServer) {
      Object.assign(process.env, loadEnv("development", root, ""));
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
        const isApi = /^\/api\/[a-z]+$/.test(url.pathname);
        const isPage = req.headers.accept?.includes("text/html") || url.pathname === "/login";
        if (!isApi && !isPage) return next();
        try {
          const request = await toRequest(req, url);
          const gate = await server.ssrLoadModule(path.join(root, "middleware.ts"));
          const verdict: Response = await gate.default(request);
          if (!verdict.headers.get("x-middleware-next")) return send(res, verdict);

          if (url.pathname === "/login") req.url = "/login.html";
          if (!isApi) return next();
          const handler = await server.ssrLoadModule(path.join(root, `${url.pathname}.ts`));
          return send(res, await handler.default.fetch(request));
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), vercelLocal()],
  resolve: {
    alias: {
      "@": path.resolve(root, "client", "src"),
      "@shared": path.resolve(root, "shared"),
    },
  },
  root: path.resolve(root, "client"),
  envDir: root,
  build: {
    outDir: path.resolve(root, "dist"),
    emptyOutDir: true,
  },
});
