const SECRET_KEY = "MY_HOME_MADE_KEY_123";

let sockets = [];

export default {
  fetch(request) {
    const url = new URL(request.url);

    // WebSocket for dashboard
    if (url.pathname === "/live" && request.headers.get("Upgrade") === "websocket") {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);

      server.accept();
      sockets.push(server);

      server.addEventListener("close", () => {
        sockets = sockets.filter(s => s !== server);
      });

      return new Response(null, { status: 101, webSocket: client });
    }

    // Receive events
    if (url.pathname === "/event" && request.method === "POST") {
      const key = request.headers.get("x-auth-key");
      if (key !== SECRET_KEY) {
        return new Response("Unauthorized", { status: 401 });
      }

      return request.json().then(data => {
        const payload = JSON.stringify({
          time: new Date().toISOString(),
          message: data.message || "Event received"
        });

        sockets.forEach(ws => ws.send(payload));
        return new Response("OK");
      });
    }

    return new Response("Not found", { status: 404 });
  }
};
