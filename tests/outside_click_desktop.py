import json, time
ORIGIN = "http://localhost:3000"
CORS = {"Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        "Content-Type": "application/json"}

def candles():
    now = int(time.time()) // 60 * 60
    out, p = [], 1.1
    for i in range(300):
        t = now - (300 - i) * 60
        o = p; c = p + ((i * 7919) % 11 - 5) * 0.0001
        out.append({"time": t, "open": o, "high": max(o, c) + 0.0002, "low": min(o, c) - 0.0002, "close": c}); p = c
    return out

async def api(route):
    req = route.request
    if req.method == "OPTIONS":
        return await route.fulfill(status=204, headers=CORS)
    u = req.url
    body = {}
    if "/api/auth/me" in u: body = {"id": "u1", "email": "TEST_u@example.com", "name": "TEST_User"}
    elif "/api/market/instruments" in u: body = [{"symbol": "EURUSD_OTC", "name": "EUR/USD OTC", "payout": 85, "digits": 5, "category": "currencies"}]
    elif "/api/accounts" in u: body = [{"id": "a1", "type": "demo", "balance": 10000, "currency": "USD"}]
    elif "/api/wallet" in u: body = {"balance": 10000}
    elif "/api/trade/open" in u or "/api/trade/history" in u: body = []
    elif "/api/config/public" in u: body = {}
    await route.fulfill(status=200, headers=CORS, body=json.dumps(body))

def ws_handler(ws):
    ws.send('0' + json.dumps({"sid": "s1", "upgrades": [], "pingInterval": 300000, "pingTimeout": 300000, "maxPayload": 1000000}))
    def on_msg(m):
        if isinstance(m, bytes): return
        if m.startswith('40'):
            ws.send('40' + json.dumps({"sid": "x1"}))
        elif m.startswith('42'):
            rest = m[2:]
            i = 0
            while i < len(rest) and rest[i].isdigit(): i += 1
            ack = rest[:i]
            try: arr = json.loads(rest[i:])
            except Exception: return
            if ack:
                if arr and arr[0] == "candles/get":
                    ws.send('43' + ack + json.dumps([{"candles": candles()}]))
                else:
                    ws.send('43' + ack + json.dumps([{"ok": True, "items": [], "drawings": [], "indicators": []}]))
        elif m == '2':
            ws.send('3')
    ws.on_message(on_msg)

async def setup(page, w, h):
    await page.set_viewport_size({"width": w, "height": h})
    await page.route("https://api.binaryfundglobal.com/**", api)
    await page.route_web_socket("wss://api.binaryfundglobal.com/**", ws_handler)
    await page.goto(ORIGIN + "/")
    await page.evaluate("() => { localStorage.setItem('bfg_token','TEST_tok'); localStorage.setItem('bfg_trade_active','EURUSD_OTC'); }")
    await page.goto(ORIGIN + "/demo-trade")
    await page.wait_for_timeout(4000)
