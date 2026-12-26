const express = require("express");
const path = require("path");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const compression = require("compression");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "vct-archive-jwt-secret-2026";
const ADMIN_ID = "Admin";
const ADMIN_PW = process.env.ADMIN_PW || "mnasdvoiewf23";

/* ── PostgreSQL 연결 ──────────────────────────────── */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
});

/* ── DB 초기화 ─────────────────────────────────────── */
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_data (
      key        TEXT PRIMARY KEY,
      value      TEXT NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      username      TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'user',
      created_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  /* Admin 계정 시드 (없을 때만 생성) */
  const adminHash = await bcrypt.hash(ADMIN_PW, 10);
  await pool.query(
    `INSERT INTO users (username, password_hash, role)
     VALUES ($1, $2, 'admin')
     ON CONFLICT (username) DO NOTHING`,
    [ADMIN_ID, adminHash]
  );
  /* app_data.key LIKE 쿼리 최적화 — text_pattern_ops 인덱스 */
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_app_data_key_pattern
    ON app_data (key text_pattern_ops)
  `).catch(() => {}); /* 이미 존재하면 무시 */
  /* 경기 예정 일정 — Admin 전용 API로만 쓰기 (app_data와 분리) */
  await pool.query(`
    CREATE TABLE IF NOT EXISTS upcoming_schedule (
      id   INTEGER PRIMARY KEY,
      rev  INTEGER NOT NULL DEFAULT 0,
      data TEXT NOT NULL DEFAULT '[]'
    )
  `);
  await pool.query("INSERT INTO upcoming_schedule (id) VALUES (1) ON CONFLICT (id) DO NOTHING");
  console.log("DB tables ready");
}
initDB().catch((e) => console.error("DB init error:", e.message));

/* ── 미들웨어 ─────────────────────────────────────── */
/* gzip 압축 — SSE 스트림은 filter로 제외 */
app.use(compression({
  filter: (req, res) => {
    if (req.path === '/api/events') return false;
    return compression.filter(req, res);
  },
  level: 6,
  threshold: 1024, /* 1KB 미만은 압축 생략 */
}));
app.use(express.json({ limit: "10mb" })); /* rebuild-vct-p에서 localData 대량 전송 허용 */
app.use(express.static(path.join(__dirname), {
  setHeaders: function(res, filePath) {
    if (filePath.endsWith('.html')) {
      /* HTML: 캐시 없음 (경기 결과 즉시 반영) */
      res.setHeader('Cache-Control', 'no-store');
    } else if (/\.(png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|otf)$/.test(filePath)) {
      /* 이미지·폰트: 7일 캐시 (변경 시 파일명으로 버스팅) */
      res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    } else if (/\.(js|css)$/.test(filePath)) {
      /* JS·CSS: no-cache (ETag로 변경 감지, 항상 서버 확인) */
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(gz)$/.test(filePath)) {
      /* CSV.GZ: 직접 접근 차단 */
      res.setHeader('Cache-Control', 'private, no-store');
    }
  }
}));

/* ── SSE: 실시간 브로드캐스트 ────────────────────── */
const sseClients = new Set();

app.get("/api/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  /* 25초마다 ping (프록시/방화벽 연결 유지) */
  const ping = setInterval(() => {
    try { res.write(": ping\n\n"); } catch (e) { cleanup(); }
  }, 25000);

  sseClients.add(res);

  function cleanup() {
    clearInterval(ping);
    sseClients.delete(res);
  }
  req.on("close", cleanup);
  req.on("error", cleanup);
});

function broadcast(payload) {
  const msg = `data: ${JSON.stringify(payload)}\n\n`;
  sseClients.forEach((client) => {
    try { client.write(msg); } catch (e) { sseClients.delete(client); }
  });
}

/* ── API: 전체 데이터 조회 ────────────────────────── */
app.get("/api/data/all", async (req, res) => {
  try {
    const result = await pool.query("SELECT key, value FROM app_data");
    const data = {};
    result.rows.forEach((row) => { data[row.key] = row.value; });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

/* ── API: prefix로 키 목록 조회 (매치 페이지 초기 로드용) ── */
app.get("/api/data-prefix", async (req, res) => {
  const prefix = req.query.prefix;
  if (!prefix) return res.status(400).json({ error: "prefix required" });
  try {
    const result = await pool.query(
      "SELECT key, value FROM app_data WHERE key LIKE $1",
      [prefix + "%"]
    );
    const data = {};
    result.rows.forEach((row) => { data[row.key] = row.value; });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 단일 키 조회 ────────────────────────────── */
app.get("/api/data/:key", async (req, res) => {
  const key = decodeURIComponent(req.params.key);
  try {
    const result = await pool.query("SELECT value FROM app_data WHERE key=$1", [key]);
    res.json(result.rows[0]?.value ?? null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 데이터 저장 (upsert) ────────────────────── */
app.post("/api/data/:key", async (req, res) => {
  const key = decodeURIComponent(req.params.key);
  const { value } = req.body;
  if (value === undefined) return res.status(400).json({ error: "value required" });
  try {
    await pool.query(
      `INSERT INTO app_data (key, value)
       VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [key, String(value)]
    );
    /* 실시간 브로드캐스트 */
    broadcast({ type: "set", key, value: String(value) });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 리더보드 (코인 순위, admin 제외, 상위 10명) ── */
app.get("/api/leaderboard", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ad.key, ad.value
      FROM app_data ad
      JOIN users u ON u.username = SUBSTRING(ad.key FROM 7)
      WHERE ad.key LIKE 'coins:%'
        AND u.role NOT IN ('admin', 'test')
      ORDER BY CAST(ad.value AS INTEGER) DESC
      LIMIT 10
    `);
    const rows = result.rows.map((r) => ({
      username: r.key.slice(6),         /* 'coins:' 접두사 제거 */
      coins:    parseInt(r.value, 10),
    }));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 데이터 삭제 ─────────────────────────────── */
app.delete("/api/data/:key", async (req, res) => {
  const key = decodeURIComponent(req.params.key);
  try {
    await pool.query("DELETE FROM app_data WHERE key=$1", [key]);
    /* 실시간 브로드캐스트 */
    broadcast({ type: "delete", key });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── 인증 미들웨어 ────────────────────────────────── */
function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: "로그인이 필요합니다." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "유효하지 않은 토큰입니다." });
  }
}
function requireAdmin(req, res, next) {
  requireAuth(req, res, function () {
    if (req.user.role !== "admin") return res.status(403).json({ error: "관리자만 접근할 수 있습니다." });
    next();
  });
}

/* ── API: 경기 예정 일정 ──────────────────────────── */
function validSchedule(rows) {
  const str = (v, n) => typeof v === "string" && v.trim() && v.length <= n;
  const logo = v => typeof v === "string" && v.length < 180000 &&
    (!v || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(v) || /^\.\.\/assets\/[^"'<>\\]+\.(png|svg|webp|jpe?g)$/.test(v));
  return Array.isArray(rows) && rows.length <= 500 && rows.every(m => m &&
    str(m.id, 80) && Number.isSafeInteger(m.start) && m.start > 0 && m.start < 253402300800000 &&
    ["event", "type", "stage", "region", "format"].every(k => str(m[k], 80)) &&
    logo(m.eventLogo || "") &&
    (m.score === undefined || (Array.isArray(m.score) && m.score.length === 2 && m.score.every(n => Number.isInteger(n) && n >= 0 && n <= 9))) &&
    ["", "live", "done"].includes(m.status || "") && (m.endedAt === undefined || Number.isSafeInteger(m.endedAt)) &&
    Array.isArray(m.teams) && m.teams.length === 2 && m.teams.every(t => t && str(t.name, 45) && logo(t.logo))
  ) && new Set(rows.map(m => m.id)).size === rows.length;
}
async function readSchedule() {
  const r = await pool.query("SELECT rev, data FROM upcoming_schedule WHERE id=1");
  return { rev: r.rows[0].rev, rows: JSON.parse(r.rows[0].data) };
}
/* 공개: 끝나지 않은 경기(진행 중 포함) 10개 + 최근 끝난 5개 */
app.get("/api/upcoming", async (req, res) => {
  try {
    const { rows } = await readSchedule();
    res.set("Cache-Control", "no-store");
    const open = rows.filter(m => m.status !== "done")
      .sort((a, b) => (b.status === "live") - (a.status === "live") || a.start - b.start).slice(0, 10);
    const done = rows.filter(m => m.status === "done")
      .sort((a, b) => (b.endedAt || b.start) - (a.endedAt || a.start)).slice(0, 5);
    res.json([...open, ...done]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/api/upcoming/all", requireAdmin, async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    res.json(await readSchedule());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put("/api/upcoming", requireAdmin, async (req, res) => {
  const { rows, rev } = req.body || {};
  if (!Number.isSafeInteger(rev) || !validSchedule(rows)) return res.status(400).json({ error: "입력값을 확인해 주세요." });
  try {
    const r = await pool.query("UPDATE upcoming_schedule SET data=$1, rev=rev+1 WHERE id=1 AND rev=$2", [JSON.stringify(rows), rev]);
    if (!r.rowCount) return res.status(409).json({ error: "다른 창에서 먼저 저장했습니다." });
    res.json({ rev: rev + 1 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 회원가입 ────────────────────────────────── */
app.post("/api/auth/register", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password)
    return res.status(400).json({ error: "아이디와 비밀번호를 입력해 주세요." });
  if (username.length < 2 || username.length > 20)
    return res.status(400).json({ error: "아이디는 2~20자여야 합니다." });
  if (password.length < 4)
    return res.status(400).json({ error: "비밀번호는 4자 이상이어야 합니다." });
  if (username === ADMIN_ID)
    return res.status(400).json({ error: "사용할 수 없는 아이디입니다." });
  try {
    const exists = await pool.query("SELECT id FROM users WHERE username=$1", [username]);
    if (exists.rows.length > 0)
      return res.status(409).json({ error: "이미 사용 중인 아이디입니다." });
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (username, password_hash, role) VALUES ($1, $2, 'user') RETURNING id, username, role",
      [username, hash]
    );
    const user = result.rows[0];
    /* 신규 유저 코인 지급 */
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [`coins:${user.username}`, "1000"]
    );
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "30d" });
    res.json({ token, username: user.username, role: user.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
});

/* ── API: 로그인 ──────────────────────────────────── */
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password)
    return res.status(400).json({ error: "아이디와 비밀번호를 입력해 주세요." });
  try {
    const result = await pool.query("SELECT id, username, password_hash, role FROM users WHERE username=$1", [username]);
    if (result.rows.length === 0)
      return res.status(401).json({ error: "아이디 또는 비밀번호가 올바르지 않습니다." });
    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match)
      return res.status(401).json({ error: "아이디 또는 비밀번호가 올바르지 않습니다." });
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "30d" });
    res.json({ token, username: user.username, role: user.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
});

/* ── API: 토큰 검증 ───────────────────────────────── */
app.get("/api/auth/me", (req, res) => {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    res.json({ username: payload.username, role: payload.role });
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

/* ── API: 티어리스트 이벤트 목록 조회 ───────────── */
app.get("/api/tierlist/events", async (req, res) => {
  try {
    const [evRes, postRes] = await Promise.all([
      pool.query("SELECT value FROM app_data WHERE key LIKE 'tlevt:%' ORDER BY updated_at DESC"),
      pool.query("SELECT key FROM app_data WHERE key LIKE 'tlpost:%'"),
    ]);
    const counts = {};
    postRes.rows.forEach((r) => {
      const parts = r.key.split(":"); // tlpost:{evtId}:{username}
      if (parts[1]) counts[parts[1]] = (counts[parts[1]] || 0) + 1;
    });
    const events = evRes.rows.map((r) => {
      const e = JSON.parse(r.value);
      e.postCount = counts[e.id] || 0;
      return e;
    });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 티어리스트 이벤트 생성/수정 (admin) ───── */
app.post("/api/tierlist/events", requireAdmin, async (req, res) => {
  const evt = req.body;
  if (!evt.id) evt.id = Date.now().toString();
  const key = `tlevt:${evt.id}`;
  try {
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [key, JSON.stringify(evt)]
    );
    broadcast({ type: "tl-event-update", event: evt });
    res.json({ ok: true, id: evt.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 티어리스트 이벤트 삭제 (admin) ─────────── */
app.delete("/api/tierlist/events/:id", requireAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    await pool.query(
      "DELETE FROM app_data WHERE key=$1 OR key LIKE $2 OR key LIKE $3",
      [`tlevt:${id}`, `tlpost:${id}:%`, `tllike:${id}:%`]
    );
    broadcast({ type: "tl-event-delete", id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 이벤트별 게시물 조회 (좋아요 포함) ──────── */
app.get("/api/tierlist/events/:id/posts", async (req, res) => {
  try {
    const [postsRes, likesRes] = await Promise.all([
      pool.query("SELECT value FROM app_data WHERE key LIKE $1 ORDER BY updated_at DESC",
        [`tlpost:${req.params.id}:%`]),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE $1",
        [`tllike:${req.params.id}:%`]),
    ]);
    const likesMap = {};
    likesRes.rows.forEach((r) => {
      const postUser = r.key.split(":")[2]; // tllike:{evtId}:{postUser}
      if (postUser) likesMap[postUser] = JSON.parse(r.value);
    });
    const posts = postsRes.rows.map((r) => {
      const p = JSON.parse(r.value);
      p.likes = likesMap[p.username] || [];
      return p;
    });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 이벤트별 게시 (로그인 필요) ────────────── */
app.post("/api/tierlist/events/:id/posts", requireAuth, async (req, res) => {
  const evtId = req.params.id;
  const { tierData } = req.body || {};
  if (!tierData) return res.status(400).json({ error: "tierData required" });
  const username = req.user.username;
  const post = { username, tierData, eventId: evtId, createdAt: new Date().toISOString() };
  const key = `tlpost:${evtId}:${username}`;
  try {
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [key, JSON.stringify(post)]
    );
    broadcast({ type: "tl-post", eventId: evtId, post });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 이벤트별 게시물 삭제 (admin 또는 본인) ── */
app.delete("/api/tierlist/events/:id/posts/:username", requireAuth, async (req, res) => {
  const { id, username } = req.params;
  if (req.user.role !== "admin" && req.user.username !== username)
    return res.status(403).json({ error: "권한이 없습니다." });
  try {
    await pool.query("DELETE FROM app_data WHERE key=$1 OR key=$2",
      [`tlpost:${id}:${username}`, `tllike:${id}:${username}`]);
    broadcast({ type: "tl-delete", eventId: id, username });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 게시물 좋아요 토글 (로그인 필요) ──────── */
app.post("/api/tierlist/events/:id/posts/:postUser/like", requireAuth, async (req, res) => {
  const { id, postUser } = req.params;
  const liker = req.user.username;
  const key = `tllike:${id}:${postUser}`;
  try {
    const result = await pool.query("SELECT value FROM app_data WHERE key=$1", [key]);
    let likes = result.rows[0] ? JSON.parse(result.rows[0].value) : [];
    const idx = likes.indexOf(liker);
    if (idx >= 0) likes.splice(idx, 1); else likes.push(liker);
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [key, JSON.stringify(likes)]
    );
    broadcast({ type: "tl-like", eventId: id, postUser, likes });
    res.json({ ok: true, likes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 시즌 목록 조회 ────────────────────────── */
app.get("/api/seasons", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT key, value FROM app_data WHERE key LIKE 'season:%:top3' ORDER BY key ASC"
    );
    const seasons = result.rows.map((r) => ({
      season: parseInt(r.key.split(":")[1], 10),
      top3: JSON.parse(r.value),
    }));
    res.json(seasons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 시즌 종료 (admin) ─ 코인 리셋 + 순위 기록 */
app.post("/api/season/end", requireAdmin, async (req, res) => {
  try {
    /* 현재 시즌 번호 */
    const snRes = await pool.query("SELECT value FROM app_data WHERE key='season:current'");
    const seasonNum = snRes.rows[0] ? parseInt(snRes.rows[0].value, 10) : 1;

    /* 상위 3명 (admin 제외) */
    const top3Res = await pool.query(`
      SELECT ad.key, ad.value
      FROM app_data ad
      JOIN users u ON u.username = SUBSTRING(ad.key FROM 7)
      WHERE ad.key LIKE 'coins:%' AND u.role NOT IN ('admin', 'test')
      ORDER BY CAST(ad.value AS INTEGER) DESC
      LIMIT 3
    `);
    const top3 = top3Res.rows.map((r, i) => ({
      rank:     i + 1,
      username: r.key.slice(6),
      coins:    parseInt(r.value, 10),
    }));

    /* 시즌 기록 저장 */
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [`season:${seasonNum}:top3`, JSON.stringify(top3)]
    );

    /* 다음 시즌 번호 저장 */
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ('season:current', $1)
       ON CONFLICT (key) DO UPDATE SET value=$1, updated_at=NOW()`,
      [String(seasonNum + 1)]
    );

    /* 모든 유저 코인 → 금고에 누적 후 1000으로 리셋 (admin 제외) */
    const coinsRes = await pool.query(`
      SELECT ad.key, ad.value FROM app_data ad
      JOIN users u ON u.username = SUBSTRING(ad.key FROM 7)
      WHERE ad.key LIKE 'coins:%' AND u.role NOT IN ('admin', 'test')
    `);
    await Promise.all(
      coinsRes.rows.map(async (r) => {
        const username   = r.key.slice(6);
        const earned     = parseInt(r.value, 10) || 0;
        const vaultKey   = `vault:${username}`;
        const vaultRes   = await pool.query(
          "SELECT value FROM app_data WHERE key=$1", [vaultKey]
        );
        const prevVault  = vaultRes.rows[0] ? parseInt(vaultRes.rows[0].value, 10) : 0;
        /* 금고 누적 저장 */
        await pool.query(
          `INSERT INTO app_data (key, value) VALUES ($1, $2)
           ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
          [vaultKey, String(prevVault + earned)]
        );
        /* 코인 리셋 */
        await pool.query(
          `UPDATE app_data SET value='1000', updated_at=NOW() WHERE key=$1`,
          [r.key]
        );
      })
    );

    broadcast({ type: "season-end", season: seasonNum, top3 });
    res.json({ ok: true, season: seasonNum, top3 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 유저의 최근 티어리스트 게시물 ─────────── */
app.get("/api/tierlist/user/:username/recent", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT key, value FROM app_data
       WHERE key LIKE $1
       ORDER BY updated_at DESC LIMIT 1`,
      [`tlpost:%:${req.params.username}`]
    );
    if (!result.rows[0]) return res.json(null);
    const post = JSON.parse(result.rows[0].value);
    /* 이벤트 정보도 함께 반환 */
    const evtRes = await pool.query(
      "SELECT value FROM app_data WHERE key=$1",
      [`tlevt:${post.eventId}`]
    );
    post.event = evtRes.rows[0] ? JSON.parse(evtRes.rows[0].value) : null;
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 유저의 모든 티어리스트 게시물 ─────────── */
app.get("/api/tierlist/user/:username/posts", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT key, value FROM app_data WHERE key LIKE $1 ORDER BY updated_at DESC`,
      [`tlpost:%:${req.params.username}`]
    );
    if (!result.rows.length) return res.json([]);
    const posts = result.rows.map((r) => {
      const post = JSON.parse(r.value);
      // key 형식: tlpost:{evtId}:{username}
      post.eventId = r.key.split(":")[1];
      return post;
    });
    // 이벤트 정보 병렬 fetch
    const evtIds = [...new Set(posts.map((p) => p.eventId))];
    const evtRows = await Promise.all(
      evtIds.map((id) =>
        pool.query("SELECT value FROM app_data WHERE key=$1", [`tlevt:${id}`])
      )
    );
    const evtMap = {};
    evtIds.forEach((id, i) => {
      evtMap[id] = evtRows[i].rows[0] ? JSON.parse(evtRows[i].rows[0].value) : null;
    });
    posts.forEach((p) => { p.event = evtMap[p.eventId] || null; });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 선수 이름 rename (admin 전용) ─────────── */
app.post("/api/admin/rename-player", requireAdmin, async (req, res) => {
  const { from, to } = req.body;
  if (!from || !to) return res.status(400).json({ error: "from, to 필요" });
  try {
    const prefixes = ["vct_p:"];
    let renamed = [];

    for (const prefix of prefixes) {
      const oldKey = `${prefix}${from}`;
      const newKey = `${prefix}${to}`;
      const found = await pool.query(
        "SELECT key, value FROM app_data WHERE lower(key)=lower($1)",
        [oldKey]
      );
      if (found.rows.length === 0) continue;
      const { key: realOldKey, value } = found.rows[0];
      await pool.query(
        `INSERT INTO app_data (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
        [newKey, value]
      );
      await pool.query("DELETE FROM app_data WHERE key=$1", [realOldKey]);
      renamed.push({ from: realOldKey, to: newKey });
    }

    /* vct_roster:* 에서 선수 이름 일괄 갱신 */
    const rosterRows = await pool.query(
      "SELECT key, value FROM app_data WHERE key LIKE 'vct_roster:%'"
    );
    for (const row of rosterRows.rows) {
      let parsed;
      try { parsed = JSON.parse(row.value); } catch { continue; }
      let changed = false;
      const fields = Array.isArray(parsed) ? [parsed] : [parsed.main || [], parsed.subs || []];
      fields.forEach(arr => {
        const idx = arr.findIndex(p => p && p.toLowerCase() === from.toLowerCase());
        if (idx !== -1) { arr[idx] = to; changed = true; }
      });
      if (!changed) continue;
      const newVal = JSON.stringify(parsed);
      await pool.query(
        `INSERT INTO app_data (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
        [row.key, newVal]
      );
      renamed.push({ from: `${row.key}:${from}`, to: `${row.key}:${to}` });
    }

    res.json({ ok: true, renamed });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ── API: 선수 데이터 삭제 (admin 전용) ─────────── */
app.post("/api/admin/delete-player", requireAdmin, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "name 필요" });
  try {
    const prefixes = ["vct_p:"];
    let deleted = [];
    for (const prefix of prefixes) {
      const key = `${prefix}${name}`;
      const r = await pool.query(
        "DELETE FROM app_data WHERE lower(key)=lower($1) RETURNING key",
        [key]
      );
      if (r.rows.length > 0) deleted.push(r.rows[0].key);
    }
    res.json({ ok: true, deleted });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ── API: 전체 데이터 리셋 (admin 전용) ─────────── */
app.post("/api/admin/full-reset", requireAdmin, async (req, res) => {
  try {
    // 1. 티어리스트 (이벤트, 게시물, 좋아요)
    await pool.query("DELETE FROM app_data WHERE key LIKE 'tlevt:%'");
    await pool.query("DELETE FROM app_data WHERE key LIKE 'tlpost:%'");
    await pool.query("DELETE FROM app_data WHERE key LIKE 'tllike:%'");

    // 2. 승부 예측 (매치, 베팅)
    await pool.query("DELETE FROM app_data WHERE key LIKE 'pred:match:%'");
    await pool.query("DELETE FROM app_data WHERE key LIKE 'pred:bet:%'");

    // 3. 명예의 전당 + 시즌 기록
    await pool.query("DELETE FROM app_data WHERE key LIKE 'season:%'");

    // 4. 코인 전부 삭제 (계정 삭제 후 재가입 시 자동 발급)
    await pool.query("DELETE FROM app_data WHERE key LIKE 'coins:%'");

    // 5. 출석체크 기록
    await pool.query("DELETE FROM app_data WHERE key LIKE 'attend:%'");

    // 6. Admin·test 제외 모든 계정 삭제
    await pool.query("DELETE FROM users WHERE role NOT IN ('admin', 'test')");

    broadcast({ type: "force-reload" });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: vct_p:* DB 트리밍 (admin 전용) ──────────── */
app.post("/api/admin/trim-vct-p", requireAdmin, async (req, res) => {
  const limit = Math.max(1, Math.min(200, parseInt(req.body.limit) || 30));
  try {
    const { rows } = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_p:%'");
    let trimmed = 0, skipped = 0;
    for (const row of rows) {
      try {
        const pd = JSON.parse(row.value);
        if (pd && Array.isArray(pd.maps) && pd.maps.length > limit) {
          const newVal = JSON.stringify({ maps: pd.maps.slice(-limit) });
          await pool.query("UPDATE app_data SET value=$1, updated_at=NOW() WHERE key=$2", [newVal, row.key]);
          trimmed++;
        } else {
          skipped++;
        }
      } catch (_e) { skipped++; }
    }
    res.json({ ok: true, trimmed, skipped, limit });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: DB 저장 현황 (admin 전용) ─────────────── */
/* ── 선수 스탯 전체 재빌드: players:* → vct_p:* ── */
app.post("/api/admin/rebuild-player-stats", requireAdmin, async (req, res) => {
  try {
    /* 1. match-meta 읽기 (league/stage/tournament 참조용) */
    const metaRows = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'match-meta:%'");
    const metaMap = {};
    for (const row of metaRows.rows) {
      const mk = row.key.slice('match-meta:'.length);
      try { metaMap[mk] = JSON.parse(row.value); } catch {}
    }

    /* 2. 기존 vct_p:* 읽기 (메타/우승기록 보존용) */
    const vctpRows = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_p:%'");
    const vctp = {};
    for (const row of vctpRows.rows) {
      const pName = row.key.slice('vct_p:'.length);
      try {
        const pd = JSON.parse(row.value);
        vctp[pName] = { meta: pd.meta || {}, wins: pd.wins || [], maps: [] };
      } catch { vctp[pName] = { maps: [] }; }
    }

    /* 3. players:* 전체 처리 */
    const playersRows = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'players:%'");
    let mapCount = 0;
    for (const row of playersRows.rows) {
      // key: players:matchKey:mapIdx
      const withoutPrefix = row.key.slice('players:'.length);
      const lastColon = withoutPrefix.lastIndexOf(':');
      if (lastColon === -1) continue;
      const matchKey = withoutPrefix.slice(0, lastColon);
      const mapIdx   = parseInt(withoutPrefix.slice(lastColon + 1));
      if (isNaN(mapIdx)) continue;

      let data;
      try { data = JSON.parse(row.value); } catch { continue; }
      if (!data || Array.isArray(data)) continue;

      const meta  = metaMap[matchKey] || {};
      const league     = data._league     || meta.league     || '';
      const stage      = data._stage      || meta.stage      || '';
      const tournament = data._tournament || meta.tournament || '';

      for (const [pKey, slot] of Object.entries(data)) {
        if (pKey.startsWith('_') || !slot || typeof slot !== 'object') continue;
        const pName = (slot.name || '').trim();
        if (!pName || pName === '-') continue;

        if (!vctp[pName]) vctp[pName] = { maps: [] };
        if (!vctp[pName].maps) vctp[pName].maps = [];

        // 기존 entry 찾기 또는 생성
        let entry = vctp[pName].maps.find(e => e.matchKey === matchKey && e.mapIdx === mapIdx);
        if (!entry) { entry = { matchKey, mapIdx }; vctp[pName].maps.push(entry); }

        if (league)     entry.league     = league;
        if (stage)      entry.stage      = stage;
        if (tournament) entry.tournament = tournament;

        if (slot.agent && slot.agent.trim()) entry.agent = slot.agent.trim(); else delete entry.agent;
        if (slot.acs != null && slot.acs !== '') entry.acs = slot.acs; else delete entry.acs;
        if (slot.kda && String(slot.kda).includes('/')) entry.kda = slot.kda; else delete entry.kda;

        const hasStats = 'acs' in entry || 'kda' in entry;
        if (!hasStats) {
          vctp[pName].maps = vctp[pName].maps.filter(e => !(e.matchKey === matchKey && e.mapIdx === mapIdx));
        } else {
          mapCount++;
        }
      }
    }

    /* 4. 재빌드된 vct_p:* 저장 */
    let saved = 0;
    for (const [pName, pd] of Object.entries(vctp)) {
      if (!pd.maps || pd.maps.length === 0) continue;
      const key = `vct_p:${pName}`;
      const value = JSON.stringify(pd);
      await pool.query(
        "INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2",
        [key, value]
      );
      saved++;
    }

    res.json({ ok: true, players: saved, entries: mapCount });
  } catch (e) {
    console.error('[rebuild-player-stats]', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/user-count", requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT COUNT(*) AS cnt FROM users");
    res.json({ count: parseInt(rows[0].cnt) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── 서버 성능 모니터링 (admin 전용) ──────────────── */
app.get("/api/admin/health", requireAdmin, (req, res) => {
  const mem = process.memoryUsage();
  const uptime = process.uptime();
  res.json({
    uptime: Math.round(uptime),
    uptimeHuman: `${Math.floor(uptime/3600)}h ${Math.floor((uptime%3600)/60)}m`,
    memory: {
      rss:       Math.round(mem.rss       / 1024 / 1024),
      heapUsed:  Math.round(mem.heapUsed  / 1024 / 1024),
      heapTotal: Math.round(mem.heapTotal / 1024 / 1024),
      external:  Math.round(mem.external  / 1024 / 1024),
    },
    sseClients: sseClients.size,
    pollRunning: _pollRunning,
    nodeVersion: process.version,
  });
});

app.get("/api/admin/storage-info", requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT key, octet_length(value) AS bytes FROM app_data ORDER BY bytes DESC LIMIT 50"
    );
    const totalRow = await pool.query("SELECT SUM(octet_length(value)) AS total FROM app_data");
    const total = parseInt(totalRow.rows[0].total) || 0;
    res.json({
      totalKB: Math.round(total / 1024),
      limitKB: 51200,
      top: rows.map(r => ({ key: r.key, kb: Math.round(r.bytes / 1024 * 10) / 10 }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 전체 뷰어 새로고침 트리거 ─────────────── */
app.post("/api/refresh", (req, res) => {
  broadcast({ type: "force-reload" });
  res.json({ ok: true });
});

/* ── API: 코인 조회 (미등록 시 1000 자동 지급) ──────── */
app.get("/api/coins", requireAuth, async (req, res) => {
  const key = `coins:${req.user.username}`;
  try {
    const result = await pool.query("SELECT value FROM app_data WHERE key=$1", [key]);
    if (!result.rows[0]) {
      await pool.query(
        `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
        [key, "1000"]
      );
      return res.json({ coins: 1000 });
    }
    res.json({ coins: parseInt(result.rows[0].value, 10) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 건의함 제출 (누구나) ──────────────────────── */
app.post("/api/suggestions", async (req, res) => {
  const text = String((req.body && req.body.text) || "").trim();
  if (!text) return res.status(400).json({ error: "내용을 입력해주세요." });
  if (text.length > 500) return res.status(400).json({ error: "500자 이하로 입력해주세요." });
  const key = `suggest:${Date.now()}`;
  try {
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [key, JSON.stringify({ text, at: new Date().toISOString() })]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 건의함 목록 (Admin 전용) ───────────────────── */
app.get("/api/suggestions", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT key, value FROM app_data WHERE key LIKE 'suggest:%' ORDER BY key DESC"
    );
    res.json(result.rows.map((r) => {
      const v = JSON.parse(r.value);
      return { key: r.key, text: v.text, at: v.at };
    }));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 건의함 삭제 (Admin 전용) ───────────────────── */
app.delete("/api/suggestions/:ts", requireAdmin, async (req, res) => {
  const key = `suggest:${req.params.ts}`;
  try {
    await pool.query("DELETE FROM app_data WHERE key=$1", [key]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 공지 작성 (Admin 전용) ────────────────────── */
app.post("/api/notices", requireAdmin, async (req, res) => {
  const title = String((req.body && req.body.title) || "").trim();
  const text  = String((req.body && req.body.text)  || "").trim();
  if (!title) return res.status(400).json({ error: "제목을 입력해주세요." });
  if (!text)  return res.status(400).json({ error: "내용을 입력해주세요." });
  if (title.length > 100) return res.status(400).json({ error: "제목은 100자 이하로 입력해주세요." });
  if (text.length  > 1000) return res.status(400).json({ error: "내용은 1000자 이하로 입력해주세요." });
  const key = `notice:${Date.now()}`;
  try {
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [key, JSON.stringify({ title, text, at: new Date().toISOString() })]
    );
    broadcast({ type: "new-notice", at: new Date().toISOString() });
    res.json({ ok: true, key });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 공지 목록 (로그인 유저 전체) ──────────────── */
app.get("/api/notices", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT key, value FROM app_data WHERE key LIKE 'notice:%' ORDER BY key DESC"
    );
    res.json(result.rows.map((r) => {
      const v = JSON.parse(r.value);
      return { key: r.key, title: v.title, text: v.text, at: v.at };
    }));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 공지 삭제 (Admin 전용) ────────────────────── */
app.delete("/api/notices/:ts", requireAdmin, async (req, res) => {
  const key = `notice:${req.params.ts}`;
  try {
    await pool.query("DELETE FROM app_data WHERE key=$1", [key]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 전체 보상 지급 (Admin 전용) ───────────────── */
app.post("/api/admin/reward-all", requireAdmin, async (req, res) => {
  const coins   = parseInt(req.body.coins,  10);
  const message = String(req.body.message || "").trim();
  if (!coins || coins < 1) return res.status(400).json({ error: "코인 수를 1 이상 입력하세요." });
  if (!message)            return res.status(400).json({ error: "메시지를 입력하세요." });
  try {
    /* admin·test 제외 전체 유저 코인 지급 */
    const usersRes = await pool.query(`
      SELECT ad.key, ad.value
      FROM app_data ad
      JOIN users u ON u.username = SUBSTRING(ad.key FROM 7)
      WHERE ad.key LIKE 'coins:%' AND u.role NOT IN ('admin','test')
    `);
    let count = 0;
    for (const row of usersRes.rows) {
      const cur = parseInt(row.value, 10) || 0;
      const next = cur + coins;
      await pool.query(
        `UPDATE app_data SET value=$1, updated_at=NOW() WHERE key=$2`,
        [String(next), row.key]
      );
      /* 실시간 브로드캐스트 — 개별 유저 코인 갱신 */
      broadcast({ type: "set", key: row.key, value: String(next) });
      count++;
    }
    /* 보상 공지 저장 (reward: 키) */
    const rewardKey = `reward:${Date.now()}`;
    const rewardVal = JSON.stringify({ coins, message, at: new Date().toISOString() });
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [rewardKey, rewardVal]
    );
    /* 전체 브로드캐스트 — 보상 공지 */
    broadcast({ type: "reward", coins, message, at: new Date().toISOString() });
    console.log(`[admin] 전체 보상 지급: ${coins}코인 × ${count}명 | "${message}"`);
    res.json({ ok: true, count, coins, message });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/* ── API: 금고 조회 ─────────────────────────────────── */
app.get("/api/vault", requireAuth, async (req, res) => {
  const key = `vault:${req.user.username}`;
  try {
    const result = await pool.query("SELECT value FROM app_data WHERE key=$1", [key]);
    res.json({ vault: result.rows[0] ? parseInt(result.rows[0].value, 10) : 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 예측 경기 목록 ──────────────────────────── */
app.get("/api/prediction/matches", async (req, res) => {
  try {
    const [matchRes, betRes] = await Promise.all([
      pool.query("SELECT value FROM app_data WHERE key LIKE 'pred-match:%' ORDER BY updated_at DESC"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'pred-bet:%'"),
    ]);
    const betCounts = {};
    const betTotals = {};
    betRes.rows.forEach((r) => {
      const parts = r.key.split(":");
      const matchId = parts[1];
      if (!matchId) return;
      betCounts[matchId] = (betCounts[matchId] || 0) + 1;
      try {
        const b = JSON.parse(r.value);
        betTotals[matchId] = (betTotals[matchId] || 0) + (b.amount || 0);
      } catch (_) {}
    });
    const matches = matchRes.rows.map((r) => {
      const m = JSON.parse(r.value);
      m.betCount   = betCounts[m.id] || 0;
      m.totalCoins = betTotals[m.id] || 0;
      return m;
    });
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 예측 경기 생성 (admin) ─────────────────── */
app.post("/api/prediction/matches", requireAdmin, async (req, res) => {
  const { team1, team2, odds1, odds2, label, logo1, logo2, deadline } = req.body || {};
  if (!team1 || !team2 || !odds1 || !odds2)
    return res.status(400).json({ error: "team1, team2, odds1, odds2 필수" });
  const id = Date.now().toString();
  const match = {
    id, label: label || "", team1, team2,
    odds1: parseFloat(odds1), odds2: parseFloat(odds2),
    logo1: logo1 || "", logo2: logo2 || "",
    status: "open", winner: null,
    createdAt: new Date().toISOString(),
    deadline: deadline || null,
  };
  try {
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [`pred-match:${id}`, JSON.stringify(match)]
    );
    broadcast({ type: "pred-match-update", match });
    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 예측 경기 상태 변경 open↔closed (admin) ── */
app.patch("/api/prediction/matches/:id", requireAdmin, async (req, res) => {
  const { status, odds1, odds2, deadline } = req.body || {};
  const key = `pred-match:${req.params.id}`;
  try {
    const result = await pool.query("SELECT value FROM app_data WHERE key=$1", [key]);
    if (!result.rows[0]) return res.status(404).json({ error: "not found" });
    const match = JSON.parse(result.rows[0].value);

    /* status 변경 */
    if (status !== undefined) {
      if (!["open", "closed"].includes(status))
        return res.status(400).json({ error: "status must be open or closed" });
      match.status = status;
    }

    /* 마감 시각 변경 (open 상태일 때만) */
    if (deadline !== undefined) {
      if (match.status !== "open")
        return res.status(400).json({ error: "배팅 진행 중인 경기에서만 마감 시각을 변경할 수 있습니다." });
      match.deadline = deadline ? new Date(deadline).toISOString() : null;
    }

    /* 배당률 변경 (open 상태일 때만) */
    if (odds1 !== undefined || odds2 !== undefined) {
      if (match.status !== "open")
        return res.status(400).json({ error: "배당률은 배팅 진행 중인 경기에서만 수정할 수 있습니다." });
      const o1 = parseFloat(odds1);
      const o2 = parseFloat(odds2);
      if (isNaN(o1) || isNaN(o2) || o1 < 1.01 || o2 < 1.01)
        return res.status(400).json({ error: "배당률은 1.01 이상이어야 합니다." });
      match.odds1 = o1;
      match.odds2 = o2;
    }

    await pool.query(
      `UPDATE app_data SET value=$2, updated_at=NOW() WHERE key=$1`,
      [key, JSON.stringify(match)]
    );
    broadcast({ type: "pred-match-update", match });
    res.json({ ok: true, match });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 예측 경기 삭제 (admin) ─────────────────── */
app.delete("/api/prediction/matches/:id", requireAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    await pool.query("DELETE FROM app_data WHERE key=$1 OR key LIKE $2",
      [`pred-match:${id}`, `pred-bet:${id}:%`]);
    broadcast({ type: "pred-match-delete", id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 배팅 (로그인 필요) ─────────────────────── */
app.post("/api/prediction/matches/:id/bet", requireAuth, async (req, res) => {
  const matchId = req.params.id;
  const username = req.user.username;
  const { team, amount } = req.body || {};
  const betAmount = parseInt(amount, 10);
  if (!team || !betAmount || betAmount < 1)
    return res.status(400).json({ error: "team과 amount(양수)가 필요합니다." });
  try {
    const matchRes = await pool.query("SELECT value FROM app_data WHERE key=$1", [`pred-match:${matchId}`]);
    if (!matchRes.rows[0]) return res.status(404).json({ error: "경기를 찾을 수 없습니다." });
    const match = JSON.parse(matchRes.rows[0].value);
    if (match.status !== "open") return res.status(400).json({ error: "배팅이 마감되었습니다." });
    if (match.deadline && new Date() > new Date(match.deadline))
      return res.status(400).json({ error: "배팅 마감 시각이 지났습니다." });
    if (team !== match.team1 && team !== match.team2)
      return res.status(400).json({ error: "올바른 팀을 선택해 주세요." });

    const betKey = `pred-bet:${matchId}:${username}`;
    const existing = await pool.query("SELECT value FROM app_data WHERE key=$1", [betKey]);
    if (existing.rows[0]) return res.status(409).json({ error: "이미 배팅하셨습니다." });

    const coinKey = `coins:${username}`;
    const coinRes = await pool.query("SELECT value FROM app_data WHERE key=$1", [coinKey]);
    const currentCoins = coinRes.rows[0] ? parseInt(coinRes.rows[0].value, 10) : 0;
    if (currentCoins < betAmount)
      return res.status(400).json({ error: `코인이 부족합니다. (보유: ${currentCoins})` });

    const newCoins = currentCoins - betAmount;
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [coinKey, String(newCoins)]
    );
    const bet = { username, matchId, team, amount: betAmount, createdAt: new Date().toISOString() };
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [betKey, JSON.stringify(bet)]
    );
    broadcast({ type: "pred-bet", matchId, username, team, amount: betAmount });
    res.json({ ok: true, coins: newCoins });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 정산 (admin) ──────────────────────────── */
app.post("/api/prediction/matches/:id/settle", requireAdmin, async (req, res) => {
  const matchId = req.params.id;
  const { winner } = req.body || {};
  if (!winner) return res.status(400).json({ error: "winner required" });
  try {
    const matchRes = await pool.query("SELECT value FROM app_data WHERE key=$1", [`pred-match:${matchId}`]);
    if (!matchRes.rows[0]) return res.status(404).json({ error: "not found" });
    const match = JSON.parse(matchRes.rows[0].value);
    if (match.status === "settled") return res.status(400).json({ error: "이미 정산된 경기입니다." });
    if (winner !== match.team1 && winner !== match.team2)
      return res.status(400).json({ error: "올바른 팀을 선택해 주세요." });

    const winOdds = winner === match.team1 ? match.odds1 : match.odds2;
    const betsRes = await pool.query("SELECT value FROM app_data WHERE key LIKE $1",
      [`pred-bet:${matchId}:%`]);
    for (const row of betsRes.rows) {
      const bet = JSON.parse(row.value);
      if (bet.team === winner) {
        const payout = Math.floor(bet.amount * winOdds);
        const coinKey = `coins:${bet.username}`;
        const coinRes = await pool.query("SELECT value FROM app_data WHERE key=$1", [coinKey]);
        const cur = coinRes.rows[0] ? parseInt(coinRes.rows[0].value, 10) : 0;
        await pool.query(
          `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
          [coinKey, String(cur + payout)]
        );
      }
    }
    match.status = "settled";
    match.winner = winner;
    await pool.query(
      `UPDATE app_data SET value=$2, updated_at=NOW() WHERE key=$1`,
      [`pred-match:${matchId}`, JSON.stringify(match)]
    );
    broadcast({ type: "pred-match-update", match });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 출석 체크 상태 조회 ─────────────────────── */
app.get("/api/attendance/status", requireAuth, async (req, res) => {
  const username = req.user.username;
  const kst  = new Date(Date.now() + 9 * 3600000);
  const date = kst.toISOString().slice(0, 10); // YYYY-MM-DD KST
  try {
    const result = await pool.query(
      "SELECT value FROM app_data WHERE key=$1",
      [`attend:${username}:${date}`]
    );
    res.json({ checkedIn: !!result.rows[0], date });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 출석 기록 리셋 (Admin 전용) ───────────────── */
app.delete("/api/admin/attend/:username", requireAdmin, async (req, res) => {
  const username = req.params.username;
  const kst  = new Date(Date.now() + 9 * 3600000);
  const date = kst.toISOString().slice(0, 10);
  const key  = `attend:${username}:${date}`;
  try {
    await pool.query("DELETE FROM app_data WHERE key=$1", [key]);
    res.json({ ok: true, deleted: key });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 출석 체크 (100코인 지급) ────────────────── */
app.post("/api/attendance", requireAuth, async (req, res) => {
  const username = req.user.username;
  const kst     = new Date(Date.now() + 9 * 3600000);
  const kstHour = kst.getUTCHours();  // KST hour (0~23)
  const date    = kst.toISOString().slice(0, 10);

  // 07:00 ~ 24:00 KST 만 허용
  if (kstHour < 7) {
    return res.status(400).json({ error: "출석체크는 오전 7시부터 가능합니다." });
  }

  const attendKey = `attend:${username}:${date}`;
  try {
    const existing = await pool.query(
      "SELECT value FROM app_data WHERE key=$1", [attendKey]
    );
    if (existing.rows[0])
      return res.status(409).json({ error: "오늘 이미 출석체크를 하셨습니다." });

    // 출석 기록
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
      [attendKey, "1"]
    );
    // 100코인 지급
    const coinKey = `coins:${username}`;
    const coinRes = await pool.query(
      "SELECT value FROM app_data WHERE key=$1", [coinKey]
    );
    const cur      = coinRes.rows[0] ? parseInt(coinRes.rows[0].value, 10) : 0;
    const newCoins = cur + 100;
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [coinKey, String(newCoins)]
    );
    res.json({ ok: true, coins: newCoins, bonus: 100 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 내 배팅 목록 (로그인 필요) ─────────────── */
app.get("/api/prediction/my-bets", requireAuth, async (req, res) => {
  const username = req.user.username;
  try {
    const result = await pool.query(
      "SELECT value FROM app_data WHERE key LIKE $1",
      [`pred-bet:%:${username}`]
    );
    res.json(result.rows.map((r) => JSON.parse(r.value)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 공지사항 목록 ────────────────────────────── */
app.get("/api/notices", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT value FROM app_data WHERE key LIKE 'notice:%' ORDER BY updated_at DESC"
    );
    res.json(result.rows.map((r) => JSON.parse(r.value)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 공지사항 등록 (admin) ─────────────────────── */
app.post("/api/notices", requireAdmin, async (req, res) => {
  const { title, content } = req.body || {};
  if (!title || !content)
    return res.status(400).json({ error: "title, content 필수" });
  const id = Date.now().toString();
  const notice = { id, title, content, createdAt: new Date().toISOString() };
  try {
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [`notice:${id}`, JSON.stringify(notice)]
    );
    broadcast({ type: "notice-new", notice });
    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 공지사항 삭제 (admin) ─────────────────────── */
app.delete("/api/notices/:id", requireAdmin, async (req, res) => {
  try {
    await pool.query("DELETE FROM app_data WHERE key=$1", [`notice:${req.params.id}`]);
    broadcast({ type: "notice-delete", id: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── API: thespike.gg 경기 데이터 프록시 (admin) ────── */
app.get("/api/spike-match/:id", requireAdmin, async (req, res) => {
  const matchId = req.params.id;
  const teamA   = (req.query.teamA || "").trim();
  const teamB   = (req.query.teamB || "").trim();

  function norm(s) { return (s || "").toLowerCase().replace(/\s+/g, ""); }
  /* teamFuzzyMatch는 모듈 레벨 함수 사용 */

  try {
    const r = await fetch(`https://api.thespike.gg/match/${matchId}/stats`);
    if (!r.ok) return res.status(r.status).json({ error: `thespike API ${r.status}` });
    const data = await r.json();
    const rawMaps = (data.maps || []).filter(m =>
      (m.players || []).some(p => p.averageCombatScore > 0)
    );

    const result = rawMaps.map((map, mapIdx) => {
      const players = map.players || [];

      /* 어느 팀이 A/B인지 결정 */
      const titles = [...new Set(players.map(p => p.teamTitle).filter(Boolean))];
      let sideA = titles[0] || "", sideB = titles[1] || "";
      if (teamA) {
        const matchedA = titles.find(t => norm(t) === norm(teamA))
          || titles.find(t => teamFuzzyMatch(t, teamA))
          || titles[0];
        const matchedB = titles.find(t => t !== matchedA) || titles[1];
        sideA = matchedA || sideA;
        sideB = matchedB || sideB;
      }

      const filterSide = (side, max) =>
        players
          .filter(p => norm(p.teamTitle) === norm(side) && p.averageCombatScore > 0)
          .sort((a, b) => b.averageCombatScore - a.averageCombatScore)
          .slice(0, max);

      const playersA = filterSide(sideA, 5);
      const playersB = filterSide(sideB, 5);

      const playersData = {};
      playersA.forEach((p, i) => {
        playersData[`a${i}`] = {
          name  : p.nickname,
          agent : agentKo(p),
          acs   : p.averageCombatScore,
          kda   : `${p.kills}/${p.deaths}/${p.assists}`,
        };
      });
      playersB.forEach((p, i) => {
        playersData[`b${i}`] = {
          name  : p.nickname,
          agent : agentKo(p),
          acs   : p.averageCombatScore,
          kda   : `${p.kills}/${p.deaths}/${p.assists}`,
        };
      });

      /* 라운드 데이터 ── teamIdMap 빌드 (여러 필드 시도) */
      const rawRounds = map.rounds || [];
      const teamIdMap = {};

      // 1단계: 플레이어의 여러 ID 필드를 시도
      const ID_FIELDS = ["participantId", "teamId", "organizationId", "teamParticipantId"];
      for (const field of ID_FIELDS) {
        players.forEach(p => {
          const val = p[field];
          if (val == null) return;
          const id = String(val);
          if (norm(p.teamTitle) === norm(sideA)) teamIdMap[id] = "a";
          else if (norm(p.teamTitle) === norm(sideB)) teamIdMap[id] = "b";
        });
        // 이 필드로 빌드된 teamIdMap이 실제 라운드 ID와 매칭되는지 확인
        if (rawRounds.length > 0) {
          const r0 = rawRounds[0];
          if (teamIdMap[String(r0.attackingTeamId)] || teamIdMap[String(r0.winningTeamId)]) break;
        } else break;
        // 매칭 안 되면 초기화 후 다음 필드 시도
        Object.keys(teamIdMap).forEach(k => delete teamIdMap[k]);
      }

      // 2단계: 그래도 안 되면 라운드의 고유 팀 ID를 플레이어 전체 필드 브루트포스로 매핑
      if (rawRounds.length > 0 && !teamIdMap[String(rawRounds[0].attackingTeamId)]) {
        const roundTeamIds = [...new Set(
          rawRounds.flatMap(r => [r.attackingTeamId, r.winningTeamId].filter(v => v != null).map(String))
        )];
        if (roundTeamIds.length >= 2) {
          const sampleA = players.find(p => norm(p.teamTitle) === norm(sideA));
          const sampleB = players.find(p => norm(p.teamTitle) === norm(sideB));
          if (sampleA) {
            for (const [k, v] of Object.entries(sampleA)) {
              if (roundTeamIds.includes(String(v))) {
                teamIdMap[String(v)] = "a";
                const other = roundTeamIds.find(id => id !== String(v));
                if (other) teamIdMap[other] = "b";
                break;
              }
            }
          } else if (sampleB) {
            for (const [k, v] of Object.entries(sampleB)) {
              if (roundTeamIds.includes(String(v))) {
                teamIdMap[String(v)] = "b";
                const other = roundTeamIds.find(id => id !== String(v));
                if (other) teamIdMap[other] = "a";
                break;
              }
            }
          }
        }
      }

      console.log(`[spike-match] map ${mapIdx} teamIdMap:`, teamIdMap,
        "round0:", rawRounds[0] ? { atk: rawRounds[0].attackingTeamId, win: rawRounds[0].winningTeamId } : "none");

      let firstAttacker = null;
      if (rawRounds.length > 0) {
        firstAttacker = teamIdMap[String(rawRounds[0].attackingTeamId)] || null;
      }

      const roundsArr = rawRounds.map(r => {
        const atkSide = teamIdMap[String(r.attackingTeamId)];
        const winSide = teamIdMap[String(r.winningTeamId)];
        if (!atkSide || !winSide) return { winner: null, type: null };
        const atkWon = winSide === atkSide;
        let type;
        if (atkWon) {
          type = r.winningAction === 1 ? "attack_spike" : "attack_kill";
        } else {
          switch (r.winningAction) {
            case 2: type = "def_defuse";  break;
            case 3: type = "def_kill";    break;
            case 4: type = "def_timeout"; break;
            default: type = "def_kill";
          }
        }
        return { winner: winSide, type };
      });

      const aScore = roundsArr.filter(r => r.winner === "a").length;
      const bScore = roundsArr.filter(r => r.winner === "b").length;

      // 디버그: teamIdMap이 비어 있을 경우 플레이어 샘플 & 라운드 샘플 반환
      const _dbg = Object.keys(teamIdMap).length === 0 ? {
        samplePlayerKeys: Object.keys(players[0] || {}),
        round0Raw: rawRounds[0] || null,
      } : undefined;

      return {
        mapIdx,
        title   : MAP_EN_TO_KO[map.title] || map.title || `Map ${mapIdx + 1}`,
        titleEn : map.title || "",
        teamATitle: sideA,
        teamBTitle: sideB,
        aScore, bScore, firstAttacker,
        players : playersData,
        rounds  : roundsArr,
        ..._dbg && { _debug: _dbg },
      };
    });

    res.json({ maps: result });
  } catch (err) {
    console.error("[spike-match] 오류:", err.message);
    res.status(500).json({ error: err.message });
  }
});

/* ── API: 자동입력 활성화 (admin) ─────────────────── */
app.put("/api/auto-match", requireAdmin, async (req, res) => {
  const { matchKey, team1, team2, league, thespikeMatchId } = req.body || {};
  if (!matchKey || !team1 || !team2)
    return res.status(400).json({ error: "matchKey, team1, team2 필수" });
  try {
    /* 기존 레코드의 filledMaps·thespikeMatchId 보존 */
    let existing = {};
    try {
      const r = await pool.query("SELECT value FROM app_data WHERE key=$1", [`auto-match:${matchKey}`]);
      if (r.rows[0]) existing = JSON.parse(r.rows[0].value);
    } catch {}
    const record = {
      matchKey, team1, team2, league: league || "", active: true,
      thespikeMatchId: thespikeMatchId ? String(thespikeMatchId) : (existing.thespikeMatchId || null),
      filledMaps: existing.filledMaps || [],
    };
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [`auto-match:${matchKey}`, JSON.stringify(record)]
    );
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete("/api/auto-match/:matchKey", requireAdmin, async (req, res) => {
  try {
    const key = `auto-match:${decodeURIComponent(req.params.matchKey)}`;
    await pool.query("DELETE FROM app_data WHERE key=$1", [key]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/auto-match", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query("SELECT value FROM app_data WHERE key LIKE 'auto-match:%'");
    res.json(result.rows.map((r) => JSON.parse(r.value)));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ── API: 바로 적용 (이미 끝난 경기 즉시 입력) ──────── */
app.post("/api/auto-match/apply-now", requireAdmin, async (req, res) => {
  const { matchKey, thespikeMatchId, team1, team2, league } = req.body || {};
  if (!matchKey || !thespikeMatchId)
    return res.status(400).json({ error: "matchKey, thespikeMatchId 필수" });
  try {
    /* 기존 레코드 로드 (filledMaps 보존) */
    let am = {
      matchKey, team1: team1 || "", team2: team2 || "", league: league || "",
      active: false, thespikeMatchId: String(thespikeMatchId), filledMaps: [],
    };
    try {
      const r = await pool.query("SELECT value FROM app_data WHERE key=$1", [`auto-match:${matchKey}`]);
      if (r.rows[0]) {
        const ex = JSON.parse(r.rows[0].value);
        am.filledMaps = ex.filledMaps || [];
        if (!am.team1 && ex.team1) am.team1 = ex.team1;
        if (!am.team2 && ex.team2) am.team2 = ex.team2;
        if (!am.league && ex.league) am.league = ex.league;
      }
    } catch {}

    /* thespike에서 스탯 가져오기 */
    const statsRes = await fetch(`https://api.thespike.gg/match/${thespikeMatchId}/stats`);
    if (!statsRes.ok) return res.status(502).json({ error: `thespike API 오류 (${statsRes.status})` });
    const statsData = await statsRes.json();
    const maps = statsData.maps || [];

    let applied = 0;
    for (let mapIdx = 0; mapIdx < maps.length; mapIdx++) {
      const map = maps[mapIdx];
      if ((am.filledMaps || []).includes(map.id)) continue; /* 이미 처리된 맵 skip */
      const ok = await processAutoMatchMap(am, map, mapIdx, String(thespikeMatchId));
      if (ok) {
        applied++;
        await pool.query(
          `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
          [`auto-match:${matchKey}`, JSON.stringify(am)]
        );
      }
    }
    /* ── result: 저장 (전체 스코어 + 맵별 O/X) ── */
    try {
      let totalA = 0, totalB = 0;
      const marksA = [], marksB = [];
      for (let i = 0; i < maps.length; i++) {
        const sr = await pool.query("SELECT value FROM app_data WHERE key=$1", [`stats:${matchKey}:${i}`]);
        if (!sr.rows[0]) continue;
        const s = JSON.parse(sr.rows[0].value);
        const a = s.aScore || 0, b = s.bScore || 0;
        if (a > 0 || b > 0) {
          if (a > b) { totalA++; marksA.push('O'); marksB.push('X'); }
          else if (b > a) { totalB++; marksA.push('X'); marksB.push('O'); }
          else { marksA.push(''); marksB.push(''); }
        }
      }
      if (marksA.length > 0) {
        const rKey = `result:${matchKey}`;
        const rVal = JSON.stringify({ scoreA: String(totalA), scoreB: String(totalB), marksA, marksB });
        await pool.query(`INSERT INTO app_data (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [rKey, rVal]);
        broadcast({ type: 'set', key: rKey, value: rVal });
        console.log(`[apply-now] result 저장: ${totalA}:${totalB} marks=[${marksA.join('/')}]`);
      }
    } catch (rErr) { console.error('[apply-now] result 저장 오류:', rErr.message); }

    /* ── veto: 저장 (맵 밴픽 순서, 공수 선택 제외) ── */
    let vetoDebug = null;
    try {
      /* 1) /stats 엔드포인트에 이미 veto 필드가 있을 수 있음 */
      const rawVetoFromStats = statsData.mapsVeto || statsData.mapVeto || statsData.veto || statsData.mapBanPick || null;
      /* 2) 없으면 /match/:id 따로 호출 */
      let rawVeto = rawVetoFromStats;
      if (!rawVeto || rawVeto.length === 0) {
        const mvRes = await fetch(`https://api.thespike.gg/match/${thespikeMatchId}`);
        if (mvRes.ok) {
          const mvData = await mvRes.json();
          rawVeto = mvData.mapsVeto || mvData.mapVeto || mvData.veto || mvData.mapBanPick || null;
          /* 디버그용: 응답 최상위 키 + 첫 번째 요소 샘플 */
          vetoDebug = {
            topKeys: Object.keys(mvData || {}),
            rawVeto: rawVeto ? JSON.stringify(rawVeto).slice(0, 500) : null,
            firstItem: rawVeto?.[0] ? JSON.stringify(rawVeto[0]) : null,
            statsTopKeys: Object.keys(statsData || {}),
          };
          console.log('[apply-now] /match/:id 응답 키:', vetoDebug.topKeys);
        }
      } else {
        vetoDebug = { source: '/stats', rawVeto: JSON.stringify(rawVeto).slice(0, 500) };
      }

      if (rawVeto && rawVeto.length > 0) {
        const mapsArr = rawVeto.map(step => {
          const en = step.map?.name || step.map?.title || step.mapName || step.mapTitle
                  || (typeof step.map === 'string' ? step.map : '') || step.title || step.name || '';
          return MAP_EN_TO_KO[en] || en;
        });
        // team 필드가 문자열("AURA") 또는 객체({title:...}) 둘 다 처리
        const firstTeam = (typeof rawVeto[0]?.team === 'string' ? rawVeto[0].team : null)
          || rawVeto[0]?.team?.title || rawVeto[0]?.team?.name
          || rawVeto[0]?.teamTitle  || rawVeto[0]?.teamName || '';
        const firstBan = (firstTeam && teamFuzzyMatch(firstTeam, am.team2 || team2)) ? 'B' : 'A';

        /* ── 공수 선택 자동 감지 ── */
        const sides = {};
        const choosers_obj = {};
        // BO3: ban,ban,pick,pick,ban,ban,decider / BO5: ban,ban,pick,pick,pick,pick,decider
        const STEP_TYPES_BO3 = ['ban','ban','pick','pick','ban','ban','decider'];
        const STEP_TYPES_BO5 = ['ban','ban','pick','pick','pick','pick','decider'];
        // action이 숫자인 경우(thespike: 1=pick,2=ban,3=decider) 직접 변환
        const getRt = (sv) => {
          const raw = sv?.type ?? sv?.action ?? sv?.kind ?? '';
          if (typeof raw === 'number') return raw === 1 ? 'pick' : raw === 3 ? 'decider' : 'ban';
          return String(raw).toLowerCase();
        };
        let detectedPickCount = 0;
        for (const sv of rawVeto) {
          if (getRt(sv) === 'pick') detectedPickCount++;
        }
        const stdTypes = detectedPickCount >= 4 ? STEP_TYPES_BO5 : STEP_TYPES_BO3;

        let playedMapIdx = 0;
        for (let si = 0; si < rawVeto.length; si++) {
          const rt = getRt(rawVeto[si]);
          const stype = rt.includes('pick') ? 'pick'
                      : (rt.includes('remain') || rt.includes('decider')) ? 'decider'
                      : (stdTypes[si] || 'ban');
          if (stype === 'pick' || stype === 'decider') {
            try {
              const sr = await pool.query("SELECT value FROM app_data WHERE key=$1", [`stats:${matchKey}:${playedMapIdx}`]);
              if (sr.rows[0]) {
                const s = JSON.parse(sr.rows[0].value);
                const firstAtk = s.firstAttacker; // 'a'=team1 공격 선택, 'b'=team2 공격 선택
                if (firstAtk) {
                  // 픽: picker = si%2===0 ? firstBan : other; chooser = picker의 상대
                  // 디사이더: chooser = vetoSideChooser(3,firstBan) = firstBan (step3 picker=other → chooser=firstBan)
                  let chooserCode;
                  if (stype === 'pick') {
                    const pickerCode = si % 2 === 0 ? firstBan : (firstBan === 'A' ? 'B' : 'A');
                    chooserCode = pickerCode === 'A' ? 'B' : 'A';
                  } else {
                    chooserCode = firstBan; // decider chooser = firstBan (step 3 기준)
                  }
                  // chooser 'A'=team1='a', 'B'=team2='b' in stats
                  const chooserStat = chooserCode === 'A' ? 'a' : 'b';
                  sides[si] = firstAtk === chooserStat ? 'attack' : 'defense';
                  choosers_obj[si] = chooserCode; // 'A' or 'B' (match-dark.html 기대값)
                }
              }
            } catch (e) { console.error(`[apply-now] sides step${si}:`, e.message); }
            playedMapIdx++;
          }
        }

        const vKey = `veto:${matchKey}`;
        const vVal = JSON.stringify({ firstBan, maps: mapsArr, sides, choosers: choosers_obj });
        await pool.query(`INSERT INTO app_data (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [vKey, vVal]);
        broadcast({ type: 'set', key: vKey, value: vVal });
        console.log(`[apply-now] veto 저장: firstBan=${firstBan} maps=[${mapsArr.join(',')}] sides=${JSON.stringify(sides)}`);
        vetoDebug = { ...vetoDebug, saved: true, firstBan, maps: mapsArr, sides, choosers: choosers_obj };
      } else {
        console.log('[apply-now] veto 데이터 없음 — debug:', JSON.stringify(vetoDebug).slice(0, 300));
      }
    } catch (vErr) {
      console.error('[apply-now] veto 처리 오류:', vErr.message);
      vetoDebug = { error: vErr.message };
    }

    /* apply-now 응답에 result/veto 데이터 포함 (클라이언트 직접 적용용) */
    let resultPayload = null, vetoPayload = null;
    try {
      const rr = await pool.query("SELECT value FROM app_data WHERE key=$1", [`result:${matchKey}`]);
      if (rr.rows[0]) resultPayload = JSON.parse(rr.rows[0].value);
    } catch {}
    try {
      const vr = await pool.query("SELECT value FROM app_data WHERE key=$1", [`veto:${matchKey}`]);
      if (vr.rows[0]) vetoPayload = JSON.parse(vr.rows[0].value);
    } catch {}

    res.json({ ok: true, applied, totalMaps: maps.length, result: resultPayload, veto: vetoPayload, vetoDebug });
  } catch (e) {
    console.error("[apply-now] 오류:", e.message);
    res.status(500).json({ error: e.message });
  }
});

/* ══════════════════════════════════════════════════════
   자동 주가 업데이트 — thespike.gg API 폴링
   감시 대상: VCT 2026 메인 이벤트 (챌린저스 제외)
   주기: 5분마다
   ══════════════════════════════════════════════════════ */

const WATCHED_EVENT_IDS = [
  4148, // Masters London 2026
  4157, // Americas Stage 2
  4158, // EMEA Stage 2
  4159, // China Stage 2
  4160, // Pacific Stage 2
];

/* 처리 완료 맵 추적: { "matchId": [mapId, ...] }
   맵 단위로 추적 — 경기 중간에 끝난 맵부터 바로 반영 */
/* ── 기록 DB 진단 (어드민 전용) ───────────────────────────────────────────────
   /api/admin/records-diag 에 GET 요청하면 DB에 저장된 기록 데이터 현황을 반환.
   league별 vct_p 맵 엔트리 수, vct_roster 팀 수, players/rounds/veto 키 수 확인용. */
app.get("/api/admin/records-diag", async (req, res) => {
  try {
    const [vctpRows, rosterRows, playersRows, roundsRows, vetoRows, autoRows, metaRows] = await Promise.all([
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_p:%'"),
      pool.query("SELECT key FROM app_data WHERE key LIKE 'vct_roster:%'"),
      pool.query("SELECT key FROM app_data WHERE key LIKE 'players:%'"),
      pool.query("SELECT key FROM app_data WHERE key LIKE 'rounds:%'"),
      pool.query("SELECT key FROM app_data WHERE key LIKE 'veto:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'auto-match:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'match-meta:%'"),
    ]);

    /* vct_p league별 집계 */
    const leagueCounts = {};
    const sampleByLeague = {};
    let totalMaps = 0;
    let emptyLeague = 0;
    vctpRows.rows.forEach(r => {
      try {
        const pd = JSON.parse(r.value);
        (pd.maps || []).forEach(m => {
          const lg = m.league || "";
          totalMaps++;
          if (!lg) { emptyLeague++; return; }
          leagueCounts[lg] = (leagueCounts[lg] || 0) + 1;
          if (!sampleByLeague[lg]) sampleByLeague[lg] = [];
          if (sampleByLeague[lg].length < 3) {
            sampleByLeague[lg].push({ player: r.key.slice(6), matchKey: m.matchKey, stage: m.stage });
          }
        });
      } catch {}
    });

    /* auto-match league 집계 */
    const autoByLeague = {};
    const autoSamples = {};
    autoRows.rows.forEach(r => {
      try {
        const v = JSON.parse(r.value);
        const lg = (v.league || "(없음)").toLowerCase();
        autoByLeague[lg] = (autoByLeague[lg] || 0) + 1;
        if (!autoSamples[lg]) autoSamples[lg] = [];
        if (autoSamples[lg].length < 5) autoSamples[lg].push({ key: r.key, league: v.league||"", team1: v.team1, team2: v.team2 });
      } catch {}
    });

    /* match-meta league 집계 */
    const metaByLeague = {};
    metaRows.rows.forEach(r => {
      try {
        const v = JSON.parse(r.value);
        const lg = (v.league || "").toLowerCase();
        metaByLeague[lg] = (metaByLeague[lg] || 0) + 1;
      } catch {}
    });

    /* players: 샘플 키 10개 + □utumn류 이상 이름 탐지 */
    const playerSampleKeys = playersRows.rows.slice(0, 10).map(r => r.key);
    /* vct_p pacific 샘플에서 matchKey 수집 */
    const pacificMatchKeys = new Set();
    (sampleByLeague["pacific"] || []).forEach(s => s.matchKey && pacificMatchKeys.add(s.matchKey));
    /* players 키 중 pacific matchKey와 매칭되는 건수 */
    let pacificPlayerEntries = 0;
    playersRows.rows.forEach(r => {
      const mk = r.key.slice("players:".length).replace(/:(\d+)$/, "");
      if (pacificMatchKeys.has(mk)) pacificPlayerEntries++;
    });

    res.json({
      ok: true,
      vctP: {
        players: vctpRows.rows.length,
        totalMapEntries: totalMaps,
        emptyLeague,
        byLeague: leagueCounts,
        samples: sampleByLeague,
      },
      vctRoster: { teams: rosterRows.rows.length, keys: rosterRows.rows.map(r => r.key.slice(11)) },
      players: { count: playersRows.rows.length, sampleKeys: playerSampleKeys,
                 pacificVctpMatchKeys: [...pacificMatchKeys], pacificPlayerEntries },
      rounds:  { count: roundsRows.rows.length },
      veto:    { count: vetoRows.rows.length },
      autoMatch: { total: autoRows.rows.length, byLeague: autoByLeague, samples: autoSamples },
      matchMeta: { total: metaRows.rows.length, byLeague: metaByLeague },
    });
  } catch (e) {
    console.error("[records-diag]", e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ── 기록 페이지: 전체 데이터 덤프 ─────────────────────────────────────────────
   records.html이 localStorage 대신 DB에서 직접 읽기 위해 사용하는 엔드포인트.
   vct_p, vct_roster, players, rounds, veto, 참가팀 키를 한 번에 반환한다.       */
app.get("/api/records/dump", async (req, res) => {
  try {
    const [vctpRows, rosterRows, playersRows, roundsRows, vetoRows, miscRows] = await Promise.all([
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_p:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_roster:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'players:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'rounds:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'veto:%'"),
      pool.query(
        "SELECT key, value FROM app_data WHERE key IN ($1,$2,$3)",
        ["masters_santiago_participants", "masters_london_participants", "champions_participants"]
      ),
    ]);

    const data = {};
    [vctpRows, rosterRows, playersRows, roundsRows, vetoRows, miscRows].forEach(result => {
      result.rows.forEach(row => { data[row.key] = row.value; });
    });

    res.json({ ok: true, data });
  } catch (e) {
    console.error("[records/dump]", e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ── 기록 페이지: 서버 계산 (vct_p 기반) ──────────────────────────────────
   vct_p 엔트리에 저장된 per-map stats (stage/tournament/acs/kda) +
   vct_roster 팀 정보를 결합해서 league/stage 필터링.
   league=X&stage=Y 파라미터로 필터.                                         */
app.get("/api/records/compute", async (req, res) => {
  try {
    const league    = (req.query.league    || "pacific").toLowerCase();
    const stage     = (req.query.stage     || "all").toLowerCase();
    const qualifier = (req.query.qualifier || "").toLowerCase(); /* "masters-santiago"|"masters-london"|"champions" */

    /* qualifier별 대응 tournament 키 + qualifying stage */
    const QUALIFIER_MAP = {
      "masters-santiago": { tournament: "santiago",  stage: "kickoff" },
      "masters-london":   { tournament: "london",    stage: "stage1"  },
      "champions":        { tournament: "champions", stage: "stage2"  },
    };
    const qualifierCfg = qualifier ? QUALIFIER_MAP[qualifier] : null;

    /* ══ 팀 → 리그 매핑 ══ */
    const TEAM_LEAGUE_MAP = {
      /* Pacific */
      "DetonatioN FocusMe":"pacific","FULL SENSE":"pacific","Gen.G":"pacific",
      "Global Esports":"pacific","Kiwoom DRX":"pacific","Nongshim RedForce":"pacific",
      "Paper Rex":"pacific","Rex Regum Qeon":"pacific","T1":"pacific",
      "Team Secret":"pacific","VARREL":"pacific","ZETA DIVISION":"pacific",
      /* CN */
      "Dragon Ranger Gaming":"cn","EDward Gaming":"cn","FunPlus Phoenix":"cn",
      "All Gamers":"cn","Wolves Esports":"cn","Trace Esports":"cn",
      "Nova Esports":"cn","Bilibili Gaming":"cn","Guangzhou Huadu Bilibili Gaming":"cn",
      "Wuxi Titan Esports Club":"cn","Xi Lai Gaming":"cn","TYLOO":"cn","IGZIST":"cn",
      "JD Mall JDG Esports":"cn","JDG":"cn",
      /* Americas */
      "Sentinels":"americas","Cloud9":"americas","100 Thieves":"americas",
      "NRG":"americas","Evil Geniuses":"americas","LOUD":"americas",
      "Leviatán":"americas","FURIA":"americas","KRÜ Esports":"americas",
      "G2 Esports":"americas","MIBR":"americas","ENVY":"americas",
      /* EMEA */
      "Team Heretics":"emea","Fnatic":"emea","Team Liquid":"emea",
      "Natus Vincere":"emea","Team Vitality":"emea","BBL Esports":"emea",
      "FUT Esports":"emea","Karmine Corp":"emea","GIANTX":"emea",
      "WEC C":"emea","Gentle Mates":"emea","ARETE":"emea","Mir Gaming":"emea",
      "Eternal Fire":"emea","PCIFIC Esports":"emea","ULF Esports":"emea",
    };

    /* ── 1. DB 병렬 로드 ── */
    const [vctpRows, rosterRows, roundsRows, autoRows, playersRows] = await Promise.all([
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_p:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_roster:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'rounds:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'auto-match:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'players:%'"),
    ]);

    /* ── 2. vct_roster: 선수→팀 맵 ── */
    const playerTeam = {};  /* playerName → teamName (원본 + 소문자 키 모두 저장) */
    rosterRows.rows.forEach(function(row) {
      var teamName = row.key.slice("vct_roster:".length);
      var v;
      try { v = JSON.parse(row.value); } catch(e) { return; }
      var all = (v.main || []).concat(v.subs || []);
      all.forEach(function(pn) {
        if (pn && pn !== "-") {
          playerTeam[pn] = teamName;
          playerTeam[pn.toLowerCase()] = teamName;
        }
      });
    });

    /* ── 2b. players: + vct_roster → matchKey별 팀 사이드 매핑 ──
       auto-match 데이터가 없는 경우 players: 슬롯에서 팀 이름 추론 */
    const matchTeams = {};  /* mk → { teamA (side-a), teamB (side-b) } */
    playersRows.rows.forEach(function(row) {
      var parts = row.key.split(":");
      if (parts.length < 3) return;
      var mk = parts.slice(1, -1).join(":");
      if (matchTeams[mk]) return;   /* 이미 판별된 경기는 스킵 */
      var pdata; try { pdata = JSON.parse(row.value); } catch(e) { return; }
      if (!pdata || typeof pdata !== "object" || Array.isArray(pdata)) return;
      var aCnt = {}, bCnt = {};
      for (var si = 0; si < 5; si++) {
        var aSlot = pdata["a"+si];
        var bSlot = pdata["b"+si];
        if (aSlot && aSlot.name) {
          var n = aSlot.name.trim();
          var ta = playerTeam[n] || playerTeam[n.toLowerCase()] || "";
          if (ta) aCnt[ta] = (aCnt[ta]||0) + 1;
        }
        if (bSlot && bSlot.name) {
          var nb = bSlot.name.trim();
          var tb = playerTeam[nb] || playerTeam[nb.toLowerCase()] || "";
          if (tb) bCnt[tb] = (bCnt[tb]||0) + 1;
        }
      }
      var teamA = Object.keys(aCnt).sort(function(x,y){ return aCnt[y]-aCnt[x]; })[0] || "";
      var teamB = Object.keys(bCnt).sort(function(x,y){ return bCnt[y]-bCnt[x]; })[0] || "";
      /* vct_roster 미등록 팀은 matchKey에서 직접 추출 */
      if (!teamA || !teamB) {
        var mkP = mk.split("|");
        if (mkP.length >= 3) {
          var mt1 = mkP[1].trim(), mt2 = mkP[2].trim();
          var isTeamN = function(s){ return s.length > 2 && !/^(playoffs|swiss|gf|groups|bo[0-9]|r[0-9]+|m[0-9]+|[0-9]+)$/i.test(s); };
          if (isTeamN(mt1) && isTeamN(mt2)) {
            if (teamA && !teamB) { teamB = (mt1 === teamA) ? mt2 : mt1; }
            else if (!teamA && teamB) { teamA = (mt2 === teamB) ? mt1 : mt2; }
            else { teamA = mt1; teamB = mt2; }
          }
        }
      }
      if (teamA || teamB) matchTeams[mk] = { teamA: teamA, teamB: teamB };
    });

    /* ── 3. auto-match: matchKey → { team1, team2 } ── */
    const autoMatch = {};  /* mk → { team1, team2 } */
    autoRows.rows.forEach(function(row) {
      var mk = row.key.slice("auto-match:".length);
      var v;
      try { v = JSON.parse(row.value); } catch(e) { return; }
      autoMatch[mk] = {
        team1: v.team1 || v.teamA || "",
        team2: v.team2 || v.teamB || "",
      };
    });

    /* ── 4. league/stage 필터 헬퍼 ── */
    /* 각 vct_p map 엔트리에 대해 effectiveLeague와 effectiveTournament를 결정 */
    function getEffectiveLeague(mapEntry, playerLeague) {
      var t = mapEntry.tournament || "";
      if (t === "santiago") return { effectiveLeague: "masters", tournament: "santiago" };
      if (t === "london")   return { effectiveLeague: "masters", tournament: "london" };
      if (t.indexOf("champions") !== -1) return { effectiveLeague: "champions", tournament: t };
      return { effectiveLeague: playerLeague, tournament: t };
    }

    function mapEntryMatchesLeague(mapEntry, playerLeague, tgt) {
      var eff = getEffectiveLeague(mapEntry, playerLeague);
      var el = eff.effectiveLeague;
      var et = eff.tournament;
      if (tgt === "global")           return el === "pacific" || el === "cn" || el === "americas" || el === "emea";
      if (tgt === "pacific")          return el === "pacific";
      if (tgt === "cn")               return el === "cn";
      if (tgt === "americas")         return el === "americas";
      if (tgt === "emea")             return el === "emea";
      if (tgt === "masters-santiago") return et === "santiago";
      if (tgt === "masters-london")   return et === "london";
      if (tgt === "champions")        return el === "champions";
      return false;
    }

    /* regional 리그 여부 판단 */
    var isRegionalLeague = (league === "pacific" || league === "cn" || league === "americas" || league === "emea" || league === "global");

    /* regional 리그 "전체"에서 인정하는 스테이지 집합 */
    var REGIONAL_STAGES = new Set(["kickoff","stage1","stage1playoffs","stage2","stage2playoffs"]);

    function mapEntryMatchesStage(mapEntry, tgt) {
      var s = mapEntry.stage || "";
      if (tgt === "all") {
        if (isRegionalLeague) {
          /* "전체" = KickOff + Stage1 + Stage2만. tournament 있으면 제외.
             stage 태그 없는 구형 데이터는 regional로 허용 (tournament 없으면 통과) */
          if (mapEntry.tournament) return false;
          return !s || REGIONAL_STAGES.has(s);
        }
        return true; /* Masters/Champions 탭 전체는 진짜 전체 */
      }
      if (tgt === "kickoff")    return s === "kickoff";
      if (tgt === "stage1")     return s === "stage1" || s === "stage1playoffs";
      if (tgt === "stage2")     return s === "stage2" || s === "stage2playoffs";
      if (tgt === "swiss")      return s === "swiss";
      if (tgt === "playoffs")   return s === "playoffs";
      if (tgt === "groupstage") return s === "groupstage" || s === "swiss";
      return true;
    }

    /* ── 5-pre. qualifier: 세계대회 진출팀 집합 구성 ── */
    /* vct_p를 1차 순회하여 해당 tournament에 출전한 팀 집합을 수집 */
    var qualifierTeams = null; /* null = no qualifier filter */
    var qualifierStage = null;
    if (qualifierCfg) {
      qualifierTeams = new Set();
      qualifierStage = qualifierCfg.stage;
      vctpRows.rows.forEach(function(row) {
        var pName = row.key.slice("vct_p:".length);
        var pd; try { pd = JSON.parse(row.value); } catch(e) { return; }
        if (!pd || !Array.isArray(pd.maps)) return;
        var team = playerTeam[pName] || "";
        if (!team || !TEAM_LEAGUE_MAP[team]) return; /* tier-1 팀만 */
        var participated = pd.maps.some(function(m) {
          return (m.tournament || "").toLowerCase() === qualifierCfg.tournament;
        });
        if (participated) qualifierTeams.add(team);
      });
    }

    /* ── 5. vct_p 순회: 선수 스탯 집계 + 필터된 matchKey 수집 ── */
    const playerStats = {};  /* name → { totalAcs, totalKills, totalDeaths, maps } */
    const filteredMatchKeys = new Set();
    var totalVctpPlayers = 0;
    var playersWithLeague = 0;
    var filteredMaps = 0;

    vctpRows.rows.forEach(function(row) {
      var playerName = row.key.slice("vct_p:".length);
      var pd;
      try { pd = JSON.parse(row.value); } catch(e) { return; }
      if (!pd || !Array.isArray(pd.maps)) return;

      totalVctpPlayers++;

      /* 선수 팀→리그 결정 */
      var team = playerTeam[playerName] || "";
      var playerLeague = TEAM_LEAGUE_MAP[team] || "";
      if (playerLeague) playersWithLeague++;

      /* qualifier 필터: 해당 세계대회 진출팀이 아니면 스킵 */
      if (qualifierTeams !== null && !qualifierTeams.has(team)) return;

      /* qualifier일 때 league/stage 오버라이드 */
      var effectiveLeague = qualifierTeams !== null ? "global" : league;
      var effectiveStage  = qualifierTeams !== null ? qualifierStage : stage;

      pd.maps.forEach(function(mapEntry) {
        if (!mapEntry || !mapEntry.matchKey) return;

        /* league 필터 */
        if (!mapEntryMatchesLeague(mapEntry, playerLeague, effectiveLeague)) return;
        /* stage 필터 */
        if (!mapEntryMatchesStage(mapEntry, effectiveStage)) return;

        /* acs / kda 유효성 검사 */
        var acs = parseInt(mapEntry.acs) || 0;
        if (acs === 0) return;
        var kdaStr = mapEntry.kda || "0/0/0";
        if (kdaStr === "0/0/0") return;
        var kdaParts = kdaStr.split("/");
        var kills  = parseInt(kdaParts[0]) || 0;
        var deaths = parseInt(kdaParts[1]) || 0;

        /* 집계 */
        if (!playerStats[playerName]) {
          playerStats[playerName] = { totalAcs:0, totalKills:0, totalDeaths:0, maps:0 };
        }
        playerStats[playerName].totalAcs    += acs;
        playerStats[playerName].totalKills  += kills;
        playerStats[playerName].totalDeaths += deaths;
        playerStats[playerName].maps        += 1;

        filteredMatchKeys.add(mapEntry.matchKey);
        filteredMaps++;
      });
    });

    /* ── 6. 상위 ACS / K/D (최소 2맵) ── */
    var playerList = Object.keys(playerStats)
      .filter(function(name) { return playerStats[name].maps >= 2; })
      .map(function(name) {
        var s = playerStats[name];
        return {
          name: name,
          team: playerTeam[name] || "",
          maps: s.maps,
          acs:  s.maps > 0 ? Math.round(s.totalAcs / s.maps) : 0,
          kd:   s.totalDeaths > 0
                  ? parseFloat((s.totalKills / s.totalDeaths).toFixed(2))
                  : parseFloat(s.totalKills.toFixed(2)),
        };
      });

    var topAcs = playerList.slice().sort(function(a,b){ return b.acs - a.acs; }).slice(0, 10);
    var topKd  = playerList.slice().sort(function(a,b){ return b.kd  - a.kd;  }).slice(0, 10);

    /* ── 7. rounds: 에서 팀 통계 ── */
    /* 팀이 해당 league에 속하는지 확인 */
    function teamMatchesLeague(teamName, tgt) {
      var tl = TEAM_LEAGUE_MAP[teamName] || "";
      /* TEAM_LEAGUE_MAP에 없는 팀(미등록)은 필터 통과 — 타 리그 팀이 아님을 증명 못하므로 허용
         (프론트 LEAGUE_TEAMS가 최종 표시 팀을 결정함) */
      if (!tl) return true;
      if (tgt === "global")    return tl === "pacific" || tl === "cn" || tl === "americas" || tl === "emea";
      if (tgt === "pacific")   return tl === "pacific";
      if (tgt === "cn")        return tl === "cn";
      if (tgt === "americas")  return tl === "americas";
      if (tgt === "emea")      return tl === "emea";
      /* masters/champions: 모든 참가팀 포함 */
      if (tgt === "masters-santiago" || tgt === "masters-london" || tgt === "champions") return true;
      return false;
    }

    const teamStats = {};  /* teamName → { maps, mapWins, pistolTotal, pistolWins, atkTotal, atkWins, defTotal, defWins } */
    function ensureTeam(t) {
      if (!t) return;
      if (!teamStats[t]) teamStats[t] = { maps:0, mapWins:0, pistolTotal:0, pistolWins:0, atkTotal:0, atkWins:0, defTotal:0, defWins:0 };
    }

    roundsRows.rows.forEach(function(row) {
      var withoutPrefix = row.key.slice("rounds:".length);
      var lastColon = withoutPrefix.lastIndexOf(":");
      if (lastColon < 0) return;
      var mk = withoutPrefix.slice(0, lastColon);
      /* rounds 항목의 matchKey가 필터된 집합에 없으면 건너뜀 */
      if (!filteredMatchKeys.has(mk)) return;

      /* 팀 이름: auto-match → players+roster 추론 → matchKey 직접 추출 순 */
      var am = autoMatch[mk];
      var teamA = (am && (am.team1 || am.teamA)) || "";
      var teamB = (am && (am.team2 || am.teamB)) || "";
      if (!teamA || !teamB) {
        var mt = matchTeams[mk];
        if (mt) { teamA = mt.teamA || ""; teamB = mt.teamB || ""; }
      }
      /* fallback: matchKey 형식 "Match N|Team1|Team2" 또는 "date|Team1|Team2" 에서 추출 */
      if (!teamA || !teamB) {
        var mkParts = mk.split("|");
        if (mkParts.length >= 3) {
          var mk_t1 = mkParts[1].trim();
          var mk_t2 = mkParts[2].trim();
          /* 팀 이름으로 유효한지 확인 (숫자·키워드 제외) */
          var isTeamName = function(s) {
            return s.length > 2 && !/^(playoffs|swiss|gf|groups|groupstage|bo[0-9]|r[0-9]+|m[0-9]+|[0-9]+)$/i.test(s);
          };
          if (isTeamName(mk_t1) && isTeamName(mk_t2)) {
            if (teamA && !teamB) {
              /* teamA는 알고 있음 → 매칭으로 teamB 결정 */
              if (mk_t1 === teamA)      teamB = mk_t2;
              else if (mk_t2 === teamA) teamB = mk_t1;
              else                       teamB = mk_t2;
            } else if (!teamA && teamB) {
              /* teamB는 알고 있음 → 매칭으로 teamA 결정 */
              if (mk_t2 === teamB)      teamA = mk_t1;
              else if (mk_t1 === teamB) teamA = mk_t2;
              else                       teamA = mk_t1;
            } else {
              /* 둘 다 모름 → matchKey 순서 그대로 */
              teamA = mk_t1; teamB = mk_t2;
            }
          }
        }
      }
      if (!teamA || !teamB) return;

      var rounds;
      try { rounds = JSON.parse(row.value); } catch(e) { return; }
      if (!Array.isArray(rounds) || !rounds.length) return;

      /* 권역 리그에서는 해당 리그 소속 팀만 집계 (타 리그 팀 오염 방지) */
      var isRegionalLg = ["pacific","cn","americas","emea"].indexOf(league) !== -1;
      var trackA = !isRegionalLg || teamMatchesLeague(teamA, league);
      var trackB = !isRegionalLg || teamMatchesLeague(teamB, league);
      if (!trackA && !trackB) return;

      if (trackA) { ensureTeam(teamA); teamStats[teamA].maps += 1; }
      if (trackB) { ensureTeam(teamB); teamStats[teamB].maps += 1; }

      /* 맵 승자 판별 */
      var aWins = 0, bWins = 0;
      rounds.forEach(function(r) { if (r.winner === "a") aWins++; else if (r.winner === "b") bWins++; });
      if (trackA && aWins > bWins) teamStats[teamA].mapWins++;
      if (trackB && bWins > aWins) teamStats[teamB].mapWins++;

      rounds.forEach(function(r, idx) {
        if (!r || !r.winner) return; /* 미입력 라운드 스킵 */
        var isPistol = (idx === 0 || idx === 12);
        var type = r.type || "";
        var winner = r.winner; /* "a" | "b" */

        var isAtk = type.indexOf("attack_") === 0;
        var isDef = type.indexOf("def_") === 0;

        /* 공격/수비 추적: type이 결과를 결정 (attacker won → winner was attacker) */
        if (isAtk || isDef) {
          /* isAtk: 공격팀(winner side)이 이김 / isDef: 수비팀(winner side)이 이김 */
          var atkSide = isAtk ? winner : (winner === "a" ? "b" : "a");
          if (atkSide === "a") {
            if (trackA) { teamStats[teamA].atkTotal++; if (isAtk) teamStats[teamA].atkWins++; }
            if (trackB) { teamStats[teamB].defTotal++; if (isDef) teamStats[teamB].defWins++; }
          } else {
            if (trackB) { teamStats[teamB].atkTotal++; if (isAtk) teamStats[teamB].atkWins++; }
            if (trackA) { teamStats[teamA].defTotal++; if (isDef) teamStats[teamA].defWins++; }
          }
        }

        if (isPistol) {
          if (trackA) { teamStats[teamA].pistolTotal++; if (winner === "a") teamStats[teamA].pistolWins++; }
          if (trackB) { teamStats[teamB].pistolTotal++; if (winner === "b") teamStats[teamB].pistolWins++; }
        }
      });
    });

    res.json({
      ok: true,
      league,
      stage,
      qualifier,
      qualifierTeams: qualifierTeams ? [...qualifierTeams] : null,
      matchCount: filteredMatchKeys.size,
      topAcs,
      topKd,
      teamStats,
      _debug: {
        totalVctpPlayers,
        playersWithLeague,
        filteredMaps,
        uniqueMatchKeys: filteredMatchKeys.size,
        qualifierTeamCount: qualifierTeams ? qualifierTeams.size : null,
        sampleMatchKeys: [...filteredMatchKeys].slice(0, 20),
        teamStatsKeys: Object.keys(teamStats),
      },
    });
  } catch(e) {
    console.error("[records/compute]", e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ── 임시 디버그: rounds 키 형태 확인 ── */
app.get("/api/debug/rounds-keys", async (req, res) => {
  try {
    const r = await pool.query("SELECT key FROM app_data WHERE key LIKE 'rounds:%' LIMIT 50");
    res.json({ ok: true, keys: r.rows.map(function(x){ return x.key; }) });
  } catch(e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ── 임시 디버그: DB에 저장된 실제 팀/선수 이름 확인 ── */
app.get("/api/debug/roster", async (req, res) => {
  try {
    const rosterRows = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_roster:%'");
    const result = {};
    rosterRows.rows.forEach(function(row) {
      var teamName = row.key.slice("vct_roster:".length);
      var v; try { v = JSON.parse(row.value); } catch(e) { return; }
      result[teamName] = {
        main: (v.main || []).slice(0, 5),
        subs: (v.subs || []).slice(0, 3),
      };
    });
    res.json({ ok: true, teams: Object.keys(result).sort(), detail: result });
  } catch(e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ── 임시 디버그: 특정 리그의 teamStats + matchTeams 샘플 ── */
app.get("/api/debug/teamstats", async (req, res) => {
  try {
    const league = (req.query.league || "pacific").toLowerCase();
    /* players: 로 matchTeams 구성 */
    const [rosterRows, playersRows] = await Promise.all([
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_roster:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'players:%' LIMIT 200"),
    ]);
    const playerTeam = {};
    rosterRows.rows.forEach(function(row) {
      var tn = row.key.slice("vct_roster:".length);
      var v; try { v = JSON.parse(row.value); } catch(e) { return; }
      (v.main||[]).concat(v.subs||[]).forEach(function(p) {
        if (p) { playerTeam[p] = tn; playerTeam[p.toLowerCase()] = tn; }
      });
    });
    const matchTeamsSample = {};
    playersRows.rows.forEach(function(row) {
      var parts = row.key.split(":");
      if (parts.length < 3) return;
      var mk = parts.slice(1, -1).join(":");
      if (matchTeamsSample[mk]) return;
      var pdata; try { pdata = JSON.parse(row.value); } catch(e) { return; }
      if (!pdata || typeof pdata !== "object") return;
      var aCnt = {}, bCnt = {};
      for (var si = 0; si < 5; si++) {
        var aS = pdata["a"+si]; if (aS && aS.name) { var ta = playerTeam[aS.name]||playerTeam[aS.name.toLowerCase()]||"?"; aCnt[ta]=(aCnt[ta]||0)+1; }
        var bS = pdata["b"+si]; if (bS && bS.name) { var tb = playerTeam[bS.name]||playerTeam[bS.name.toLowerCase()]||"?"; bCnt[tb]=(bCnt[tb]||0)+1; }
      }
      var tA = Object.keys(aCnt).sort(function(x,y){return aCnt[y]-aCnt[x];})[0]||"";
      var tB = Object.keys(bCnt).sort(function(x,y){return bCnt[y]-bCnt[x];})[0]||"";
      matchTeamsSample[mk] = { teamA: tA, teamB: tB, aCnt, bCnt };
    });
    /* league 포함된 matchKeys만 필터 */
    var leagueMatches = {};
    Object.keys(matchTeamsSample).forEach(function(mk) {
      var mt = matchTeamsSample[mk];
      if ((mt.teamA+mt.teamB).toLowerCase().indexOf(league.slice(0,3)) !== -1 ||
          mk.toLowerCase().indexOf(league.slice(0,3)) !== -1) {
        leagueMatches[mk] = mt;
      }
    });
    res.json({
      ok: true,
      league,
      rosterTeams: Object.keys(playerTeam).filter(function(k){ return k === k.toLowerCase() ? false : true; }).sort(),
      matchTeamsSample: leagueMatches,
      allMatchSample: Object.keys(matchTeamsSample).slice(0,30).reduce(function(o,k){ o[k]=matchTeamsSample[k]; return o; }, {}),
    });
  } catch(e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ── 기록 페이지: 팀 상세 (조합, 맵 승률, 밴픽) ─────────────────────────────
   /api/records/team-detail?league=X&stage=Y&team=T                            */
app.get("/api/records/team-detail", async (req, res) => {
  try {
    const league   = (req.query.league || "pacific").toLowerCase();
    const stage    = (req.query.stage  || "all").toLowerCase();
    const teamName = (req.query.team   || "").trim();
    if (!teamName) return res.status(400).json({ ok: false, error: "team 파라미터 필요" });

    /* ── 헬퍼 (compute와 동일한 로직 복사) ── */
    const TEAM_LEAGUE_MAP2 = {
      "DetonatioN FocusMe":"pacific","FULL SENSE":"pacific","Gen.G":"pacific",
      "Global Esports":"pacific","Kiwoom DRX":"pacific","Nongshim RedForce":"pacific",
      "Paper Rex":"pacific","Rex Regum Qeon":"pacific","T1":"pacific",
      "Team Secret":"pacific","VARREL":"pacific","ZETA DIVISION":"pacific",
      "Dragon Ranger Gaming":"cn","EDward Gaming":"cn","FunPlus Phoenix":"cn",
      "All Gamers":"cn","Wolves Esports":"cn","Trace Esports":"cn",
      "Nova Esports":"cn","Bilibili Gaming":"cn","Guangzhou Huadu Bilibili Gaming":"cn",
      "Wuxi Titan Esports Club":"cn","Xi Lai Gaming":"cn","TYLOO":"cn","IGZIST":"cn",
      "JD Mall JDG Esports":"cn","JDG":"cn",
      "Sentinels":"americas","Cloud9":"americas","100 Thieves":"americas",
      "NRG":"americas","Evil Geniuses":"americas","LOUD":"americas",
      "Leviatán":"americas","FURIA":"americas","KRÜ Esports":"americas",
      "G2 Esports":"americas","MIBR":"americas","ENVY":"americas",
      "Team Heretics":"emea","Fnatic":"emea","Team Liquid":"emea",
      "Natus Vincere":"emea","Team Vitality":"emea","BBL Esports":"emea",
      "FUT Esports":"emea","Karmine Corp":"emea","GIANTX":"emea",
      "WEC C":"emea","Gentle Mates":"emea","ARETE":"emea","Mir Gaming":"emea",
      "Eternal Fire":"emea","PCIFIC Esports":"emea","ULF Esports":"emea",
    };
    function inferLeagueFromTeam2(t1, t2) {
      if (t1 && TEAM_LEAGUE_MAP2[t1]) return TEAM_LEAGUE_MAP2[t1];
      if (t2 && TEAM_LEAGUE_MAP2[t2]) return TEAM_LEAGUE_MAP2[t2];
      return "";
    }
    const MK_LEAGUE_KW = { pacific:"pacific", emea:"emea", americas:"americas", cn:"cn",
                           masters:"masters", champions:"champions", london:"masters", santiago:"masters" };
    function inferLeagueFromKey(mk) {
      var parts = mk.split("|");
      for (var i = 0; i < parts.length; i++) {
        var pl = parts[i].toLowerCase();
        if (MK_LEAGUE_KW[pl]) return MK_LEAGUE_KW[pl];
      }
      if (parts.length >= 3) {
        var lg = inferLeagueFromTeam2(parts[1], parts[2]);
        if (lg) return lg;
      }
      return "";
    }
    const MK_STAGE_KW = { kickoff:"kickoff", stage1:"stage1", stage2:"stage2",
                          stage1playoffs:"stage1playoffs", stage2playoffs:"stage2playoffs",
                          swiss:"swiss", playoffs:"playoffs", groupstage:"groupstage" };
    function inferStageFromKey(mk) {
      var parts = mk.split("|");
      var p0 = (parts[0] || "").toLowerCase();
      if (p0.indexOf("stage1playoffs") !== -1) return "stage1playoffs";
      if (p0.indexOf("stage2playoffs") !== -1) return "stage2playoffs";
      if (MK_STAGE_KW[p0]) return MK_STAGE_KW[p0];
      for (var i = 0; i < parts.length; i++) {
        var pl = parts[i].toLowerCase();
        if (MK_STAGE_KW[pl]) return MK_STAGE_KW[pl];
      }
      return "";
    }
    function matchesLeague(meta, tgt) {
      var l = meta.league || "";
      if (tgt === "global")           return l === "pacific" || l === "cn" || l === "americas" || l === "emea";
      if (tgt === "pacific")          return l === "pacific";
      if (tgt === "cn")               return l === "cn";
      if (tgt === "americas")         return l === "americas";
      if (tgt === "emea")             return l === "emea";
      if (tgt === "masters-santiago") return l === "masters" && (meta.tournament || "") === "santiago";
      if (tgt === "masters-london")   return l === "masters" && (meta.tournament || "") === "london";
      if (tgt === "champions")        return l === "champions";
      return false;
    }
    function matchesStage(meta, tgt) {
      if (tgt === "all") return true;
      var s = meta.stage || "";
      if (tgt === "kickoff")    return s === "kickoff";
      if (tgt === "stage1")     return s === "stage1" || s === "stage1playoffs";
      if (tgt === "stage2")     return s === "stage2" || s === "stage2playoffs";
      if (tgt === "swiss")      return s === "swiss";
      if (tgt === "playoffs")   return s === "playoffs";
      if (tgt === "groupstage") return s === "groupstage" || s === "swiss";
      return true;
    }

    /* ── DB 로드 ── */
    const [autoRows, metaRows, playersRows, roundsRows, vetoRows, rosterRows, vctpRows2] = await Promise.all([
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'auto-match:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'match-meta:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'players:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'rounds:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'veto:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_roster:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_p:%'"),  /* key도 필요 */
    ]);

    /* matchKey → meta */
    const matchMeta = {};
    metaRows.rows.forEach(function(row) {
      var mk = row.key.slice("match-meta:".length);
      var v; try { v = JSON.parse(row.value); } catch(e) { return; }
      matchMeta[mk] = { league: v.league || inferLeagueFromKey(mk), stage: v.stage || inferStageFromKey(mk),
                        tournament: v.tournament || "", teamA: v.teamA||v.team1||"", teamB: v.teamB||v.team2||"" };
    });
    autoRows.rows.forEach(function(row) {
      var mk = row.key.slice("auto-match:".length);
      var v; try { v = JSON.parse(row.value); } catch(e) { return; }
      if (!matchMeta[mk]) matchMeta[mk] = { league:"", stage:"", tournament:"", teamA:"", teamB:"" };
      var t1 = v.team1||v.teamA||"", t2 = v.team2||v.teamB||"";
      if (v.league) matchMeta[mk].league = v.league;
      else if (!matchMeta[mk].league) matchMeta[mk].league = inferLeagueFromTeam2(t1, t2);
      if (!matchMeta[mk].teamA && t1) matchMeta[mk].teamA = t1;
      if (!matchMeta[mk].teamB && t2) matchMeta[mk].teamB = t2;
      if (!matchMeta[mk].stage) matchMeta[mk].stage = inferStageFromKey(mk);
    });
    /* vct_roster: 선수→팀 매핑 (league 보강용) */
    const playerTeamForLeague = {};
    rosterRows.rows.forEach(function(row) {
      var tn = row.key.slice("vct_roster:".length);
      var v; try { v = JSON.parse(row.value); } catch(e) { return; }
      var all = (v.main||[]).concat(v.subs||[]);
      all.forEach(function(p) { if (p) playerTeamForLeague[p.toLowerCase()] = tn; });
    });

    /* vct_p 에서 matchKey → league/stage 보강
       ※ m.league 없어도 stage는 반드시 채워야 스테이지 필터가 동작함 */
    vctpRows2.rows.forEach(function(row) {
      var pName = row.key.slice("vct_p:".length);
      var pd; try { pd = JSON.parse(row.value); } catch(e) { return; }
      if (!pd || !Array.isArray(pd.maps)) return;
      /* 선수 팀 → 리그 유추 */
      var pTeam   = playerTeamForLeague[pName.toLowerCase()] || "";
      var pLeague = TEAM_LEAGUE_MAP2[pTeam] || "";
      pd.maps.forEach(function(m) {
        if (!m.matchKey) return;
        var mk = m.matchKey;
        var tournament = m.tournament || "";
        /* league: m.league → 팀 기반 → matchKey 기반 순 */
        var effectiveLeague = m.league || pLeague || inferLeagueFromKey(mk);
        if (tournament === "santiago" || tournament === "london") effectiveLeague = "masters";
        else if (tournament.indexOf("champions") !== -1) effectiveLeague = "champions";
        if (!matchMeta[mk]) matchMeta[mk] = { league:"", stage:"", tournament:"", teamA:"", teamB:"" };
        if (!matchMeta[mk].league && effectiveLeague) matchMeta[mk].league = effectiveLeague;
        if (!matchMeta[mk].stage  && m.stage)         matchMeta[mk].stage  = m.stage;
        if (!matchMeta[mk].tournament && tournament)   matchMeta[mk].tournament = tournament;
      });
    });
    playersRows.rows.forEach(function(row) {
      var withoutPrefix = row.key.slice("players:".length);
      var lc = withoutPrefix.lastIndexOf(":");
      if (lc < 0) return;
      var mk = withoutPrefix.slice(0, lc);
      if (!matchMeta[mk]) matchMeta[mk] = { league: inferLeagueFromKey(mk), stage: inferStageFromKey(mk),
                                             tournament:"", teamA:"", teamB:"" };
      else {
        if (!matchMeta[mk].league) matchMeta[mk].league = inferLeagueFromKey(mk);
        if (!matchMeta[mk].stage)  matchMeta[mk].stage  = inferStageFromKey(mk);
      }
    });

    /* matchMeta teamA/B 보강: matchKey 형식 "Match N|Team1|Team2" 에서 추출 */
    (function() {
      var isTeamN = function(s) { return s && s.length > 2 && !/^(playoffs|swiss|gf|groups|groupstage|bo[0-9]|r[0-9]+|m[0-9]+|[0-9]+)$/i.test(s.trim()); };
      Object.keys(matchMeta).forEach(function(mk) {
        var meta = matchMeta[mk];
        if (meta.teamA && meta.teamB) return;
        var parts = mk.split("|");
        if (parts.length >= 3) {
          var t1 = parts[1].trim(), t2 = parts[2].trim();
          if (isTeamN(t1) && isTeamN(t2)) {
            if (!meta.teamA) meta.teamA = t1;
            if (!meta.teamB) meta.teamB = t2;
          }
        }
      });
    })();

    /* 필터 통과 matchKey */
    const matchSet = new Set();
    Object.keys(matchMeta).forEach(function(mk) {
      var meta = matchMeta[mk];
      if (matchesLeague(meta, league) && matchesStage(meta, stage)) matchSet.add(mk);
    });

    /* vct_roster: 팀 선수 목록 */
    const teamLower = teamName.toLowerCase();
    var teamPlayers = [];
    rosterRows.rows.forEach(function(row) {
      var tn = row.key.slice("vct_roster:".length);
      if (tn.toLowerCase() !== teamLower && tn.toLowerCase().indexOf(teamLower) === -1 && teamLower.indexOf(tn.toLowerCase()) === -1) return;
      var v; try { v = JSON.parse(row.value); } catch(e) { return; }
      var all = (v.main||[]).concat(v.subs||[]);
      if (all.length > teamPlayers.length) teamPlayers = all;
    });

    /* veto: matchKey → veto 맵 */
    const vetoMap = {};
    vetoRows.rows.forEach(function(row) {
      var mk = row.key.slice("veto:".length);
      if (!matchSet.has(mk)) return;
      try { vetoMap[mk] = JSON.parse(row.value); } catch(e) {}
    });

    /* getMapName 헬퍼 */
    function getMapName(mk, mi, matchMaxIdx) {
      var veto = vetoMap[mk];
      if (!veto) return null;
      var maps = veto.maps;
      if (!Array.isArray(maps) || !maps.length) return null;
      var isBo5 = !!(veto.gf || veto.bo5);
      if (!isBo5) isBo5 = (parseInt(matchMaxIdx) || 0) >= 3;
      if (!isBo5 && veto.sides) isBo5 = veto.sides[4] !== undefined || veto.sides[5] !== undefined;
      if (!isBo5) {
        var dp = (String(mk).split("|")[0] || "").toLowerCase();
        isBo5 = dp.indexOf("grand") !== -1 || dp.indexOf(" gf") !== -1 || dp.indexOf("_gf") !== -1 || dp.startsWith("gf");
      }
      var stepPos;
      if      (mi === 0) stepPos = 2;
      else if (mi === 1) stepPos = 3;
      else if (mi === 2) stepPos = isBo5 ? 4 : 6;
      else if (mi === 3) stepPos = 5;
      else if (mi === 4) stepPos = 6;
      else return null;
      return maps[stepPos] || null;
    }

    const MAP_NAME_KO = {
      "Ascent":"어센트","Split":"스플릿","Fracture":"프랙처","Bind":"바인드",
      "Breeze":"브리즈","Abyss":"어비스","Lotus":"로터스","Sunset":"선셋","Summit":"서밋",
      "Pearl":"펄","Icebox":"아이스박스","Corrode":"코로드","Haven":"헤이븐","헤이브":"헤이븐",
    };
    function normMap(n) { return MAP_NAME_KO[n] || n; }

    /* players 키 그룹화: mk → [mapIdx, ...] */
    const mkMapIdxSet = {};  /* mk → Set(mapIdx) */
    playersRows.rows.forEach(function(row) {
      var wp = row.key.slice("players:".length);
      var lc = wp.lastIndexOf(":");
      if (lc < 0) return;
      var mk = wp.slice(0, lc);
      if (!matchSet.has(mk)) return;
      var mi = parseInt(wp.slice(lc+1)) || 0;
      if (!mkMapIdxSet[mk]) mkMapIdxSet[mk] = new Set();
      mkMapIdxSet[mk].add(mi);
    });

    /* players: 에서 팀 사이드 판별 + 에이전트 수집 */
    const compositions = {};  /* mapName → { agentKey → { agents, count, matches } } */
    const mapWinRates  = {};  /* mapName → { wins, total } */
    const banPick      = {};  /* mapName → { teamPick, opponentPick, teamBan, opponentBan } */

    const playerSet = new Set(teamPlayers.map(function(p){ return p.toLowerCase(); }));

    /* players 키 → rows 맵 */
    const playersData = {};
    playersRows.rows.forEach(function(row) {
      playersData[row.key] = row.value;
    });
    const roundsData = {};
    roundsRows.rows.forEach(function(row) {
      roundsData[row.key] = row.value;
    });

    /* ── 1패스: matchKey별 팀 사이드(A/B) 미리 판별 ──
       meta.teamA/B가 없는 경우에도 players 데이터로 판별 가능 */
    const teamSideByMatch = {};  /* mk → "A" | "B" */
    Object.keys(mkMapIdxSet).forEach(function(mk) {
      var aCnt = 0, bCnt = 0;
      mkMapIdxSet[mk].forEach(function(mi) {
        var praw = playersData["players:" + mk + ":" + mi];
        if (!praw) return;
        var pdata; try { pdata = JSON.parse(praw); } catch(e) { return; }
        for (var si = 0; si < 5; si++) {
          var aS = pdata["a"+si]; if (aS && aS.name && playerSet.has(aS.name.toLowerCase())) aCnt++;
          var bS = pdata["b"+si]; if (bS && bS.name && playerSet.has(bS.name.toLowerCase())) bCnt++;
        }
      });
      if      (aCnt > bCnt) teamSideByMatch[mk] = "A";
      else if (bCnt > aCnt) teamSideByMatch[mk] = "B";
    });

    /* teamSideByMatch 폴백: playerSet이 비어있거나 판별 못 한 경우 matchMeta.teamA/B 사용 */
    matchSet.forEach(function(mk) {
      if (teamSideByMatch[mk]) return;  /* 이미 판별됨 */
      var meta = matchMeta[mk];
      if (!meta) return;
      var tA = (meta.teamA || "").toLowerCase(), tB = (meta.teamB || "").toLowerCase();
      if (tA === teamLower) teamSideByMatch[mk] = "A";
      else if (tB === teamLower) teamSideByMatch[mk] = "B";
    });

    matchSet.forEach(function(mk) {
      var mapIdxes = mkMapIdxSet[mk];
      if (!mapIdxes) return;
      var maxIdx = 0;
      mapIdxes.forEach(function(mi) { if (mi > maxIdx) maxIdx = mi; });

      /* ── 밴픽 처리 (players 기반 사이드 판별) ── */
      var teamSideInVeto = teamSideByMatch[mk] || null;
      var veto = vetoMap[mk];
      if (veto && Array.isArray(veto.maps) && teamSideInVeto) {
        var vetoMaps = veto.maps;
        var isBo5 = !!(veto.gf || veto.bo5) || maxIdx >= 3;
        if (!isBo5 && veto.sides) isBo5 = veto.sides[4] !== undefined || veto.sides[5] !== undefined;

        /* 픽 위치: bo3=[2,3,6] bo5=[2,3,4,5,6] */
        var pickSteps = isBo5 ? [2,3,4,5,6] : [2,3,6];
        /* 밴 위치: bo3=[0,1,4,5] bo5=[0,1] */
        var banSteps = isBo5 ? [0,1] : [0,1,4,5];

        var firstBan = veto.firstBan || "A";
        vetoMaps.forEach(function(mapName, stepIdx) {
          if (!mapName) return;
          var mn = normMap(mapName);
          /* 짝수 스텝 → firstBan 팀, 홀수 → 상대팀 */
          var isTeamStep = (stepIdx % 2 === 0) ? (firstBan === teamSideInVeto) : (firstBan !== teamSideInVeto);
          var isPick = pickSteps.indexOf(stepIdx) !== -1;
          var isBan  = banSteps.indexOf(stepIdx) !== -1;
          if (!isPick && !isBan) return;
          if (!banPick[mn]) banPick[mn] = { teamPick:0, opponentPick:0, teamBan:0, opponentBan:0 };
          if (isPick && isTeamStep)   banPick[mn].teamPick++;
          if (isPick && !isTeamStep)  banPick[mn].opponentPick++;
          if (isBan && isTeamStep)    banPick[mn].teamBan++;
          if (isBan && !isTeamStep)   banPick[mn].opponentBan++;
        });
      }

      mapIdxes.forEach(function(mi) {
        var pkey = "players:" + mk + ":" + mi;
        var praw = playersData[pkey];
        if (!praw) return;
        var pdata; try { pdata = JSON.parse(praw); } catch(e) { return; }

        /* 팀 사이드 판별 */
        var aCnt = 0, bCnt = 0;
        for (var si = 0; si < 5; si++) {
          var aSlot = pdata["a" + si]; if (aSlot && aSlot.name && playerSet.has(aSlot.name.toLowerCase())) aCnt++;
          var bSlot = pdata["b" + si]; if (bSlot && bSlot.name && playerSet.has(bSlot.name.toLowerCase())) bCnt++;
        }
        var side = null;
        if (aCnt >= 3) side = "a";
        else if (bCnt >= 3) side = "b";
        else {
          /* playerSet이 비어있는 팀(vct_roster 미등록)은 matchMeta teamA/B로 판별 */
          var sbm = teamSideByMatch[mk];
          if      (sbm === "A") side = "a";
          else if (sbm === "B") side = "b";
          else return;
        }

        /* 에이전트 5개 추출 */
        var agents = [];
        for (var si2 = 0; si2 < 5; si2++) {
          var slot = pdata[side + si2];
          if (slot && slot.agent && slot.agent !== "-") agents.push(slot.agent);
        }
        if (agents.length < 5) return;

        /* 맵 이름 */
        var rawMapName = getMapName(mk, mi, maxIdx);
        var mapName = rawMapName ? normMap(rawMapName) : null;
        if (!mapName) return;

        /* 조합 집계 */
        var agentKey = agents.slice().sort().join(",");
        if (!compositions[mapName]) compositions[mapName] = {};
        if (!compositions[mapName][agentKey]) compositions[mapName][agentKey] = { agents: agents, count: 0, matches: [] };
        compositions[mapName][agentKey].count++;
        compositions[mapName][agentKey].matches.push(mk + "|" + mi);

        /* 맵 승률: rounds에서 확인 */
        var rkey = "rounds:" + mk + ":" + mi;
        var rraw = roundsData[rkey];
        if (rraw) {
          var rounds; try { rounds = JSON.parse(rraw); } catch(e) { rounds = null; }
          if (Array.isArray(rounds) && rounds.length) {
            var aWins = 0, bWins = 0;
            rounds.forEach(function(r) { if (r.winner==="a") aWins++; else if (r.winner==="b") bWins++; });
            var won = (side === "a" && aWins > bWins) || (side === "b" && bWins > aWins);
            if (!mapWinRates[mapName]) mapWinRates[mapName] = { wins:0, total:0 };
            mapWinRates[mapName].total++;
            if (won) mapWinRates[mapName].wins++;
          }
        }
      });
    });

    /* compositions 맵별 배열 변환 */
    const compositionsOut = {};
    Object.keys(compositions).forEach(function(mapName) {
      compositionsOut[mapName] = Object.values(compositions[mapName]).sort(function(a,b){ return b.count - a.count; });
    });

    res.json({
      ok: true,
      team: teamName,
      compositions: compositionsOut,
      mapWinRates,
      banPick,
    });
  } catch(e) {
    console.error("[records/team-detail]", e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

/* ── (제거됨) vct_p 일괄 재처리 엔드포인트 ── */
app.post("/api/admin/rebuild-vct-p", requireAdmin, async (req, res) => {
  return res.status(410).json({ error: "기록 재처리 기능이 제거되었습니다." });
  /* 아래 코드는 비활성화 */
  if (false) {
  try {
    const MK_TOURNAMENTS = new Set(["london", "santiago"]);
    const MK_STAGES      = new Set(["swiss", "playoffs", "groupstage", "stage1", "stage2",
                                     "stage1playoffs", "stage2playoffs", "kickoff"]);
    const MK_LEAGUE_KEYWORDS = {
      "pacific":"pacific","emea":"emea","americas":"americas","cn":"cn",
      "masters":"masters","champions":"champions",
      "challengers-korea":"challengers-korea","challengers-japan":"challengers-japan","challengers-sea":"challengers-sea",
    };
    function inferLeague(mkParts) {
      for (const part of mkParts) {
        const pl = part.toLowerCase();
        if (MK_TOURNAMENTS.has(pl)) return "masters";
        if (MK_LEAGUE_KEYWORDS[pl]) return MK_LEAGUE_KEYWORDS[pl];
        if (pl.startsWith("ck_")) return "challengers-korea";
        if (pl.startsWith("cj_")) return "challengers-japan";
        if (pl.startsWith("sea_") || pl.startsWith("pacific_lcq_")) return "challengers-sea";
      }
      return "";
    }

    /* ── 0단계: 클라이언트가 보낸 로컬 데이터를 DB에 먼저 저장 ── */
    const localData = req.body.localData || {};
    const localEntries = Object.entries(localData).filter(
      ([k]) => k.startsWith("players:") || k.startsWith("vct_roster:") ||
               k.startsWith("match-meta:") || k.startsWith("vct_p:")
    );
    let localSaved = 0;
    for (let i = 0; i < localEntries.length; i += 50) {
      const batch = localEntries.slice(i, i + 50);
      await Promise.all(batch.map(([k, v]) =>
        pool.query(
          `INSERT INTO app_data (key, value) VALUES ($1,$2)
           ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
          [k, String(v)]
        )
      ));
      localSaved += batch.length;
    }
    if (localSaved > 0) {
      console.log(`[rebuild-vct-p] 클라이언트 로컬 데이터 ${localSaved}건 DB 저장 완료`);
    }

    /* ── 1단계: 필요한 모든 데이터를 한 번에 로드 ── */
    const [playersRows, amRows, vctpRows, rosterRows, metaRows] = await Promise.all([
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'players:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'auto-match:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_p:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_roster:%'"),
      pool.query("SELECT key, value FROM app_data WHERE key LIKE 'match-meta:%'"),
    ]);

    /* 메모리 맵 구성 */
    const amMap = {};
    amRows.rows.forEach(r => { try { amMap[r.key] = JSON.parse(r.value); } catch {} });

    const vctpMap = {}; /* lower(key) → { key, data } */
    vctpRows.rows.forEach(r => {
      try { vctpMap[r.key.toLowerCase()] = { key: r.key, data: JSON.parse(r.value) }; } catch {}
    });

    const rosterMap = {};
    rosterRows.rows.forEach(r => { try { rosterMap[r.key] = JSON.parse(r.value); } catch {} });

    /* match-meta: matchKey → { league, stage, tournament, teamA, teamB } */
    const metaMap = {};
    metaRows.rows.forEach(r => {
      try { metaMap[r.key.slice(11)] = JSON.parse(r.value); } catch {} /* "match-meta:XXX" → "XXX" */
    });

    /* ── 2단계: 메모리에서 vct_p 갱신 ── */
    const vctpUpdated = {}; /* key → 갱신된 data (마지막에 일괄 저장) */
    const teamPlayerMap = {};
    let updated = 0, skipped = 0;
    const processedMatchKeys = new Set();

    /* vct_p 기존 데이터에서 matchKey → {league, stage, tournament} 역매핑 구성
       date|teamA|teamB 형식처럼 matchKey 자체에 league가 없는 경우를 커버 */
    const matchKeyLeagueMap = {};
    for (const [, vEntry] of Object.entries(vctpMap)) {
      for (const m of (vEntry.data.maps || [])) {
        if (m.matchKey && m.league && !matchKeyLeagueMap[m.matchKey]) {
          matchKeyLeagueMap[m.matchKey] = {
            league: m.league,
            stage: m.stage || "",
            tournament: m.tournament || "",
          };
        }
      }
    }

    for (const row of playersRows.rows) {
      const keyParts = row.key.split(":");
      if (keyParts.length < 3) { skipped++; continue; }
      const mapIdx   = parseInt(keyParts[keyParts.length - 1]);
      if (isNaN(mapIdx)) { skipped++; continue; }
      const matchKey = keyParts.slice(1, -1).join(":");

      let playersData;
      try { playersData = JSON.parse(row.value); } catch { skipped++; continue; }
      if (Array.isArray(playersData)) { skipped++; continue; }

      const mkParts    = matchKey.split("|");
      const tournament = mkParts.find(p => MK_TOURNAMENTS.has(p.toLowerCase()))?.toLowerCase() || "";
      const stage      = mkParts.find(p => {
        const pl = p.toLowerCase();
        return MK_STAGES.has(pl) || pl.startsWith("ck_") || pl.startsWith("cj_") || pl.startsWith("sea_") || pl.startsWith("pacific_lcq_");
      })?.toLowerCase() || "";
      const amRec      = amMap[`auto-match:${matchKey}`];
      const metaRec    = metaMap[matchKey];
      const mlRec      = matchKeyLeagueMap[matchKey];
      /* players 데이터에 직접 저장된 league/stage (_league/_stage 필드) */
      const pdLeague   = (typeof playersData._league === "string" && playersData._league) ? playersData._league : "";
      const pdStage    = (typeof playersData._stage  === "string" && playersData._stage)  ? playersData._stage  : "";
      /* league 우선순위: auto-match > match-meta > vct_p 역매핑 > players 직접저장 > matchKey 추론 */
      const league     = (amRec?.league) || (metaRec?.league) || (mlRec?.league) || pdLeague || inferLeague(mkParts);
      /* stage도 같은 우선순위로 보완 */
      const stageVal   = stage || (metaRec?.stage) || (mlRec?.stage) || pdStage || "";

      /* vct_roster 보완용 팀→선수 수집 (auto-match 또는 match-meta에서 팀 정보 획득) */
      const t1 = amRec?.team1 || metaRec?.teamA;
      const t2 = amRec?.team2 || metaRec?.teamB;
      if (t1 && t2) {
        if (!teamPlayerMap[t1]) teamPlayerMap[t1] = new Set();
        if (!teamPlayerMap[t2]) teamPlayerMap[t2] = new Set();
        ["a0","a1","a2","a3","a4"].forEach(s => {
          const p = playersData[s]; if (p?.name && p.name !== "-") teamPlayerMap[t1].add(p.name.trim());
        });
        ["b0","b1","b2","b3","b4"].forEach(s => {
          const p = playersData[s]; if (p?.name && p.name !== "-") teamPlayerMap[t2].add(p.name.trim());
        });
      }
      processedMatchKeys.add(matchKey);

      for (const slot of Object.values(playersData)) {
        if (!slot || typeof slot !== "object" || !slot.name || slot.name === "-") continue;
        const pName = slot.name.trim();
        const vkLow = `vct_p:${pName}`.toLowerCase();

        /* 메모리에서 기존 데이터 가져오기 (없으면 새로 만들기) */
        if (!vctpMap[vkLow]) vctpMap[vkLow] = { key: `vct_p:${pName}`, data: { maps: [] } };
        const vEntry = vctpMap[vkLow];
        if (!vEntry.data.maps) vEntry.data.maps = [];

        const existIdx = vEntry.data.maps.findIndex(m => m.matchKey === matchKey && m.mapIdx === mapIdx);
        const entry = existIdx >= 0 ? { ...vEntry.data.maps[existIdx] } : { matchKey, mapIdx };

        if (league)    entry.league     = league;
        if (tournament) entry.tournament = tournament;
        if (stageVal)  entry.stage      = stageVal;
        if (slot.acs != null) entry.acs  = slot.acs;
        if (slot.kda && slot.kda.includes("/")) entry.kda = slot.kda;
        if (slot.agent) entry.agent = slot.agent;

        if (!("acs" in entry) && !("kda" in entry)) { skipped++; continue; }

        if (existIdx >= 0) vEntry.data.maps[existIdx] = entry;
        else vEntry.data.maps.push(entry);

        vctpUpdated[vEntry.key] = vEntry.data;
        updated++;
      }
    }

    /* ── 3단계: 변경된 vct_p 일괄 저장 ── */
    const vctpEntries = Object.entries(vctpUpdated);
    for (let i = 0; i < vctpEntries.length; i += 50) {
      const batch = vctpEntries.slice(i, i + 50);
      await Promise.all(batch.map(([k, v]) =>
        pool.query(
          `INSERT INTO app_data (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
          [k, JSON.stringify(v)]
        )
      ));
    }

    /* ── 4단계: vct_roster 보완 ── */
    let rosterCreated = 0;
    const rosterUpdates = [];
    for (const [teamName, playerSet] of Object.entries(teamPlayerMap)) {
      const rKey = `vct_roster:${teamName}`;
      const existing = rosterMap[rKey];
      const existingPlayers = new Set([...(existing?.main || []), ...(existing?.subs || [])]);
      const newPlayers = [...playerSet].filter(p => !existingPlayers.has(p));
      if (newPlayers.length === 0 && existing) continue;
      const merged = { main: [...new Set([...existingPlayers, ...newPlayers])], subs: existing?.subs || [] };
      rosterUpdates.push([rKey, JSON.stringify(merged)]);
      rosterCreated++;
    }
    await Promise.all(rosterUpdates.map(([k, v]) =>
      pool.query(
        `INSERT INTO app_data (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
        [k, v]
      )
    ));

    const report = {
      ok: true,
      localSaved,
      updated,
      skipped,
      rosterCreated,
      matchKeys: [...processedMatchKeys],
    };
    console.log(`[rebuild-vct-p] 완료: 로컬→DB ${localSaved}건, vct_p ${updated}건, vct_roster ${rosterCreated}건, 스킵 ${skipped}건`);
    res.json(report);
  } catch (e) {
    console.error("[rebuild-vct-p]", e);
    res.status(500).json({ error: e.message });
  }
  } /* if(false) end */
});

/* ── auto-match 폴링 메인 함수 ───────────────────────── */
let _pollRunning = false;
async function pollVctMatches() {
  if (_pollRunning) { console.log("[auto-match] 이전 폴링 진행 중 — 스킵"); return; }
  _pollRunning = true;
  try {
    const allEventMatches = {};
    const FETCH_TIMEOUT = 20000; /* 20초 타임아웃 */
    for (const eventId of WATCHED_EVENT_IDS) {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT);
        const res = await fetch(`https://api.thespike.gg/matches?eventId=${eventId}`, { signal: ctrl.signal });
        clearTimeout(tid);
        if (!res.ok) continue;
        const data = await res.json();
        allEventMatches[eventId] = Array.isArray(data) ? data : (data.matches || data.data || []);
      } catch (e) {
        console.error(`[auto-match] eventId ${eventId} 폴링 오류:`, e.message);
      }
    }
    await pollAutoMatches(allEventMatches);
  } finally {
    _pollRunning = false;
  }
}

/* ── 자동 경기 입력 (Auto-match) ────────────────────────
   match-dark 페이지에서 ON된 경기를 thespike.gg에서 찾아
   K/D/A·ACS·에이전트를 자동으로 DB에 저장
   ──────────────────────────────────────────────────── */

/* 에이전트 영어 → 한국어 매핑 */
const AGENT_EN_TO_KO = {
  "Brimstone":"브림스톤","Viper":"바이퍼","Omen":"오멘","Killjoy":"킬조이",
  "Cypher":"사이퍼","Sova":"소바","Sage":"세이지","Phoenix":"피닉스",
  "Jett":"제트","Reyna":"레이나","Raze":"레이즈","Breach":"브리치",
  "Skye":"스카이","Yoru":"요루","Astra":"아스트라","KAY/O":"케이오",
  "Chamber":"체임버","Neon":"네온","Fade":"페이드","Harbor":"하버",
  "Gekko":"게코","Deadlock":"데드록","Iso":"아이소","Clove":"클로브",
  "Vyse":"바이스","Tejo":"테호","Waylay":"웨이레이","Gecko":"게코",
  "Mix":"믹스","Veto":"비토",
};
/* 대소문자 무관 역방향 조회용 맵 */
const _AGENT_LOWER = Object.fromEntries(
  Object.entries(AGENT_EN_TO_KO).map(([k, v]) => [k.toLowerCase(), v])
);
function agentKo(p) {
  const title = p.agents?.[0]?.title || p.agents?.[0]?.name || "";
  if (!title) return "";
  return AGENT_EN_TO_KO[title] || _AGENT_LOWER[title.toLowerCase()] || title;
}

/* 맵 영어 → 한국어 매핑 */
const MAP_EN_TO_KO = {
  "Ascent":"어센트","Bind":"바인드","Split":"스플릿","Sunset":"선셋",
  "Abyss":"어비스","Pearl":"펄","Breeze":"브리즈","Haven":"헤이븐",
  "Fracture":"프랙처","Lotus":"로터스","Icebox":"아이스박스","Corrode":"코로드",
  "Summit":"서밋",
};

function normalizeTeamName(name) {
  return (name || "").toLowerCase().replace(/[\s:]+/g, "");
}

/* 팀 이름 퍼지 매칭: 정확 일치 → 포함 관계 → 단어 토큰 겹침 → 악센트 제거 비교 */
/* 팀 이름 fuzzy 매칭
   - 정확일치 → contains → 단어 토큰(공통단어 제외) → 악센트 제거
   - "Team Heretics"·"Team Vitality" 처럼 "team" 공유 → false 여야 함 */
const TEAM_GENERIC_WORDS = new Set(["team","esports","esport","gaming","games","club","fc","sc","gg","gc","red","blue","academy","global"]);
function teamFuzzyMatch(apiTitle, queryName) {
  if (!apiTitle || !queryName) return false;
  const t = normalizeTeamName(apiTitle);
  const q = normalizeTeamName(queryName);
  if (t === q) return true;
  if (t.includes(q) || q.includes(t)) return true;
  // 단어 토큰 매칭 — 공통 단어(team, esports 등) 제외, 길이 2 이상 (T1·DRX 등 2~3자 코드 포함)
  const tWords = apiTitle.toLowerCase().split(/[\s\-_]+/).filter(w => w.length >= 2 && !TEAM_GENERIC_WORDS.has(w));
  const qWords = queryName.toLowerCase().split(/[\s\-_]+/).filter(w => w.length >= 2 && !TEAM_GENERIC_WORDS.has(w));
  if (tWords.length > 0 && qWords.length > 0 &&
      qWords.some(qw => tWords.some(tw => tw.startsWith(qw) || qw.startsWith(tw)))) return true;
  // 악센트 제거 비교 (é→e, á→a, Ü→U 등)
  const strip = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  return strip(t) === strip(q) || strip(t).includes(strip(q)) || strip(q).includes(strip(t));
}

/* ── 맵 하나 처리 공통 헬퍼 (pollAutoMatches + apply-now 공용) ─────────
   am        : auto-match 레코드 (matchKey, team1, team2, league, filledMaps)
   map       : thespike stats.maps[mapIdx]
   mapIdx    : 0-based 인덱스
   tsMatchId : thespike 매치 ID
   반환값    : true=처리 완료, false=미완료 맵(skip)
   ─────────────────────────────────────────────────────────────────────── */
async function processAutoMatchMap(am, map, mapIdx, tsMatchId) {
  const players = map.players || [];
  if (!players.some((p) => p.averageCombatScore > 0)) return false; /* 미완료 맵 */

  /* ACS > 0인 선수만, ACS 내림차순, 5명 제한 */
  const teamAPlayers = players
    .filter((p) => teamFuzzyMatch(p.teamTitle, am.team1) && p.averageCombatScore > 0)
    .sort((a, b) => b.averageCombatScore - a.averageCombatScore).slice(0, 5);
  const teamBPlayers = players
    .filter((p) => teamFuzzyMatch(p.teamTitle, am.team2) && p.averageCombatScore > 0)
    .sort((a, b) => b.averageCombatScore - a.averageCombatScore).slice(0, 5);

  if (teamAPlayers.length === 0 && teamBPlayers.length === 0) return false;

  /* ── players:{matchKey}:{mapIdx} 저장 ── */
  const playersData = {};
  teamAPlayers.forEach((p, i) => {
    playersData[`a${i}`] = {
      name  : p.nickname,
      agent : agentKo(p),
      acs   : p.averageCombatScore,
      kda   : `${p.kills}/${p.deaths}/${p.assists}`,
    };
  });
  teamBPlayers.forEach((p, i) => {
    playersData[`b${i}`] = {
      name  : p.nickname,
      agent : agentKo(p),
      acs   : p.averageCombatScore,
      kda   : `${p.kills}/${p.deaths}/${p.assists}`,
    };
  });
  const playersKey = `players:${am.matchKey}:${mapIdx}`;
  const playersVal = JSON.stringify(playersData);
  await pool.query(
    `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
    [playersKey, playersVal]
  );
  broadcast({ type: "set", key: playersKey, value: playersVal });

  /* ── vct_p:{name} 업데이트 ── */
  const _MK_TOURNAMENTS = new Set(["london", "santiago"]);
  const _MK_STAGES = new Set(["swiss", "playoffs", "groupstage", "stage1", "stage2", "stage1playoffs", "stage2playoffs", "kickoff"]);
  const _mkParts       = (am.matchKey || "").split("|");
  const _mkTournament  = _mkParts.find(p => _MK_TOURNAMENTS.has(p.toLowerCase())) || "";
  const _mkStage       = _mkParts.find(p => _MK_STAGES.has(p.toLowerCase())) || "";

  for (const p of [...teamAPlayers, ...teamBPlayers]) {
    if (!p.nickname || !(p.averageCombatScore > 0)) continue;
    const vk   = `vct_p:${p.nickname}`;
    let vRow = await pool.query("SELECT key, value FROM app_data WHERE lower(key)=lower($1)", [vk]);
    /* 특수문자 정규화 fallback — "So Sweet" ↔ "So:Sweet" 등 ':' ↔ 공백 차이 처리 */
    if (!vRow.rows[0]) {
      const normNick = p.nickname.replace(/:/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
      const allVct = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'vct_p:%'");
      const matched = allVct.rows.find(r => {
        return r.key.slice(6).replace(/:/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase() === normNick;
      });
      if (matched) vRow = { rows: [matched] };
    }
    let vData  = {}, vKey = vk;
    if (vRow.rows[0]) {
      vKey = vRow.rows[0].key; /* 기존 키 재사용 — 중복 생성 방지 */
      try { vData = JSON.parse(vRow.rows[0].value); } catch {}
    }
    if (!vData.maps) vData.maps = [];
    const existIdx = vData.maps.findIndex(m => m.matchKey === am.matchKey && m.mapIdx === mapIdx);
    const entry = {
      matchKey  : am.matchKey, mapIdx, league: am.league || "",
      ..._mkTournament && { tournament: _mkTournament.toLowerCase() },
      ..._mkStage      && { stage: _mkStage.toLowerCase() },
      acs       : p.averageCombatScore,
      kda       : `${p.kills}/${p.deaths}/${p.assists}`,
      agent     : agentKo(p),
    };
    if (existIdx >= 0) vData.maps[existIdx] = entry;
    else vData.maps.push(entry);
    const vVal = JSON.stringify(vData);
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [vKey, vVal]
    );
    broadcast({ type: "set", key: vKey, value: vVal });
  }


  /* ── 라운드 & 스코어 ── */
  try {
    const teamIdMap = {};
    const ID_FIELDS = ["participantId", "teamId", "organizationId", "teamParticipantId"];
    const rawRounds = map.rounds || [];
    for (const field of ID_FIELDS) {
      players.forEach((p) => {
        const val = p[field];
        if (val == null || p.averageCombatScore <= 0) return;
        const id = String(val);
        if (teamFuzzyMatch(p.teamTitle, am.team1)) teamIdMap[id] = "a";
        else if (teamFuzzyMatch(p.teamTitle, am.team2)) teamIdMap[id] = "b";
      });
      if (rawRounds.length > 0) {
        const r0 = rawRounds[0];
        if (teamIdMap[String(r0.attackingTeamId)] || teamIdMap[String(r0.winningTeamId)]) break;
      } else break;
      Object.keys(teamIdMap).forEach(k => delete teamIdMap[k]);
    }
    /* 브루트포스 fallback */
    if (rawRounds.length > 0 && !teamIdMap[String(rawRounds[0].attackingTeamId)]) {
      const ids = [...new Set(rawRounds.flatMap(r => [r.attackingTeamId, r.winningTeamId].filter(v => v != null).map(String)))];
      if (ids.length >= 2) {
        const sA = players.find(p => teamFuzzyMatch(p.teamTitle, am.team1));
        const sB = players.find(p => teamFuzzyMatch(p.teamTitle, am.team2));
        const sp = sA || sB;
        if (sp) {
          for (const [, v] of Object.entries(sp)) {
            if (ids.includes(String(v))) {
              teamIdMap[String(v)] = sA ? "a" : "b";
              const other = ids.find(id => id !== String(v));
              if (other) teamIdMap[other] = sA ? "b" : "a";
              break;
            }
          }
        }
      }
    }

    let firstAttacker = null;
    if (rawRounds.length > 0) firstAttacker = teamIdMap[String(rawRounds[0].attackingTeamId)] || null;

    const roundsArr = rawRounds.map((r) => {
      const atkSide = teamIdMap[String(r.attackingTeamId)];
      const winSide = teamIdMap[String(r.winningTeamId)];
      if (!atkSide || !winSide) return { winner: null, type: null };
      const atkWon = winSide === atkSide;
      let type;
      if (atkWon) {
        type = r.winningAction === 1 ? "attack_spike" : "attack_kill";
      } else {
        switch (r.winningAction) {
          case 2: type = "def_defuse";  break;
          case 3: type = "def_kill";    break;
          case 4: type = "def_timeout"; break;
          default: type = "def_kill";
        }
      }
      return { winner: winSide, type };
    });

    const aScore = roundsArr.filter(r => r.winner === "a").length;
    const bScore = roundsArr.filter(r => r.winner === "b").length;

    const roundsKey = `rounds:${am.matchKey}:${mapIdx}`;
    const roundsVal = JSON.stringify(roundsArr);
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [roundsKey, roundsVal]
    );
    broadcast({ type: "set", key: roundsKey, value: roundsVal });

    const statsKey = `stats:${am.matchKey}:${mapIdx}`;
    let existingStats = { teamStats: [] };
    try {
      const sr = await pool.query("SELECT value FROM app_data WHERE key=$1", [statsKey]);
      if (sr.rows.length > 0) existingStats = JSON.parse(sr.rows[0].value);
    } catch {}
    existingStats.aScore        = aScore;
    existingStats.bScore        = bScore;
    existingStats.firstAttacker = firstAttacker;
    const statsVal = JSON.stringify(existingStats);
    await pool.query(
      `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [statsKey, statsVal]
    );
    broadcast({ type: "set", key: statsKey, value: statsVal });
  } catch (roundErr) {
    console.error(`[auto-match] 라운드 처리 오류:`, roundErr.message);
  }

  broadcast({ type: "auto-match-filled", matchKey: am.matchKey, mapIdx,
              mapName: MAP_EN_TO_KO[map.title] || map.title || "" });

  if (!am.filledMaps) am.filledMaps = [];
  am.filledMaps.push(map.id);
  console.log(`[auto-match] ${am.team1} vs ${am.team2} 맵${mapIdx + 1}(${map.title || mapIdx + 1}) 자동 입력 완료`);
  return true;
}

/* ══════════════════════════════════════════════════════
   Chiro.gg CSV Storage (admin 전용)
   월별 CSV.GZ 파일을 DB에 저장·조회·삭제
   ══════════════════════════════════════════════════════ */
const zlib = require("zlib");

function parseCSVText(text) {
  const lines = text.split("\n").filter(l => l.trim());
  if (!lines.length) return [];
  const hdrs = splitCSVLine(lines[0]);
  return lines.slice(1).map(line => {
    const vals = splitCSVLine(line);
    const obj = {};
    hdrs.forEach((h, i) => { obj[h.trim()] = (vals[i] || "").trim(); });
    return obj;
  }).filter(r => r[hdrs[0]]);
}
function splitCSVLine(line) {
  const result = []; let cur = "", inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { inQ = !inQ; }
    else if (c === "," && !inQ) { result.push(cur); cur = ""; }
    else cur += c;
  }
  result.push(cur);
  return result;
}
/* CSV 표기 → 아카이브 팀명 (같은 팀이 대회·월마다 다른 이름으로 들어오는 경우) */
const CHIRO_TEAM_ALIAS = { "雨のち晴れ": "amenochihare" };
function applyChiroAlias(rows) {
  for (const r of rows) {
    for (const col of ["team_a", "team_b", "winner", "team"]) {
      if (CHIRO_TEAM_ALIAS[r[col]]) r[col] = CHIRO_TEAM_ALIAS[r[col]];
    }
  }
  return rows;
}
function normalizeTeamForMatch(name) {
  return (name || "").toLowerCase().replace(/[\s:_\-]+/g, "").replace(/esports?|gaming|club|team/g, "");
}
function chiroTeamMatch(a, b) {
  if (!a || !b) return false;
  const na = normalizeTeamForMatch(a), nb = normalizeTeamForMatch(b);
  if (na === nb) return true;
  /* 너무 짧은 토큰은 substring 매칭 금지 (예: DTEAM→"d"가 오매칭되는 버그 방지) */
  const shorter = na.length <= nb.length ? na : nb;
  if (shorter.length >= 4 && (na.includes(nb) || nb.includes(na))) return true;
  return false;
}

/* GET /api/admin/chiro/storage */
app.get("/api/admin/chiro/storage", requireAdmin, async (req, res) => {
  try {
    const rows = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'chiro-storage:%' ORDER BY key DESC");
    const list = rows.rows.map(r => {
      const ym = r.key.slice("chiro-storage:".length);
      let meta = {}; try { const d = JSON.parse(r.value); meta = { savedAt: d.savedAt, hasMaps: !!d.maps, hasPlayers: !!d.players, hasRounds: !!d.rounds }; } catch {}
      return { yearMonth: ym, ...meta };
    });
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* POST /api/admin/chiro/storage  body: {yearMonth, maps?, players?, rounds?} base64 gz */
app.post("/api/admin/chiro/storage", requireAdmin, async (req, res) => {
  try {
    const { yearMonth, maps, players, rounds } = req.body || {};
    if (!yearMonth || !/^\d{4}-\d{2}$/.test(yearMonth)) return res.status(400).json({ error: "yearMonth 형식 오류 (YYYY-MM)" });
    const key = `chiro-storage:${yearMonth}`;
    let existing = {};
    try { const r = await pool.query("SELECT value FROM app_data WHERE key=$1", [key]); if (r.rows[0]) existing = JSON.parse(r.rows[0].value); } catch {}
    if (maps)    existing.maps    = maps;
    if (players) existing.players = players;
    if (rounds)  existing.rounds  = rounds;
    existing.savedAt = new Date().toISOString();
    await pool.query(`INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [key, JSON.stringify(existing)]);
    res.json({ ok: true, yearMonth, hasMaps: !!existing.maps, hasPlayers: !!existing.players, hasRounds: !!existing.rounds });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* DELETE /api/admin/chiro/storage/:yearMonth */
app.delete("/api/admin/chiro/storage/:yearMonth", requireAdmin, async (req, res) => {
  try {
    const ym = req.params.yearMonth;
    await pool.query("DELETE FROM app_data WHERE key=$1", [`chiro-storage:${ym}`]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* POST /api/admin/chiro/find-match  {teamA, teamB, yearMonth?} → series data */
app.post("/api/admin/chiro/find-match", requireAdmin, async (req, res) => {
  try {
    const { teamA, teamB, yearMonth, matchFrom, matchDate } = req.body || {};
    if (!teamA || !teamB) return res.status(400).json({ error: "teamA, teamB 필수" });

    /* matchFrom(예: kr_oq2)에서 Day 번호 추출 → event 필터링용 */
    let dayFilter = null;
    if (matchFrom) {
      const dm = matchFrom.match(/oq(\d+)/i);
      if (dm) dayFilter = `Day ${dm[1]}`;
    }

    const fsLib = require("fs");
    const CSV_DIR = path.join(__dirname, "assets", "CSV");

    /* ── 파일시스템 소스만 사용 ── */
    /* 파일명 패턴: {yearMonth}maps.csv.gz / {yearMonth}playermaps.csv.gz / {yearMonth}rounds.csv.gz */
    const fsSources = [];
    try {
      const ymSet = new Set();
      fsLib.readdirSync(CSV_DIR).forEach(f => { const m = f.match(/^(\d{4}-\d{2})/); if (m) ymSet.add(m[1]); });
      for (const ym of [...ymSet].sort().reverse()) {
        if (yearMonth && ym !== yearMonth) continue;
        const mapsFile    = path.join(CSV_DIR, `${ym}maps.csv.gz`);
        const playersFile = path.join(CSV_DIR, `${ym}playermaps.csv.gz`);
        const roundsFile  = path.join(CSV_DIR, `${ym}rounds.csv.gz`);
        if (!fsLib.existsSync(mapsFile)) continue;
        fsSources.push({ ym, mapsFile, playersFile: fsLib.existsSync(playersFile) ? playersFile : null, roundsFile: fsLib.existsSync(roundsFile) ? roundsFile : null });
      }
    } catch {}

    function readGZFile(filePath) {
      return zlib.gunzipSync(fsLib.readFileSync(filePath)).toString("utf8");
    }
    const allSources = fsSources.map(s => ({
      ym: s.ym,
      getMaps:    () => readGZFile(s.mapsFile),
      getPlayers: s.playersFile ? () => readGZFile(s.playersFile) : null,
      getRounds:  s.roundsFile  ? () => readGZFile(s.roundsFile)  : null,
    }));

    for (const src of allSources) {
      let mapsText;
      try { mapsText = await src.getMaps(); } catch { continue; }
      const mapsRows = applyChiroAlias(parseCSVText(mapsText));

      /* series_id 단위로 그룹 */
      const seriesMap = {};
      for (const r of mapsRows) {
        const sid = r.series_id || (r.match_id || "").split("-")[1];
        if (!sid) continue;
        if (!seriesMap[sid]) seriesMap[sid] = { seriesId: sid, matchIds: [], rows: [] };
        seriesMap[sid].rows.push(r);
        if (!seriesMap[sid].matchIds.includes(r.match_id)) seriesMap[sid].matchIds.push(r.match_id);
      }

      /* 팀 이름 퍼지 매칭 — 모든 매칭 수집 */
      const allMatched = [];
      for (const [, series] of Object.entries(seriesMap)) {
        const r0 = series.rows[0];
        const matchAA = chiroTeamMatch(r0.team_a, teamA) && chiroTeamMatch(r0.team_b, teamB);
        const matchAB = chiroTeamMatch(r0.team_a, teamB) && chiroTeamMatch(r0.team_b, teamA);
        if (!(matchAA || matchAB)) continue;
        allMatched.push({ series, chiroTeamA: r0.team_a, chiroTeamB: r0.team_b, swapped: matchAB });
      }
      if (!allMatched.length) continue;

      /* dayFilter가 있으면 해당 Day만 auto-select, 없으면 첫 번째 */
      let primary = allMatched[0];
      if (dayFilter) {
        const filtered = allMatched.filter(m => (m.series.rows[0].event || '').includes(dayFilter));
        if (filtered.length) primary = filtered[0];
      }

      /* players + rounds: 전체 매칭 시리즈 데이터 합치기 */
      const allMatchIds = allMatched.flatMap(m => m.series.matchIds);
      let playersRows = [], roundsRows = [];
      if (src.getPlayers) {
        try { playersRows = applyChiroAlias(parseCSVText(await src.getPlayers())).filter(r => allMatchIds.includes(r.match_id)); } catch {}
      }
      if (src.getRounds) {
        try { roundsRows = applyChiroAlias(parseCSVText(await src.getRounds())).filter(r => allMatchIds.includes(r.match_id)); } catch {}
      }

      /* 전체 맵 행 합치기 (목록에 모든 시리즈 표시용) */
      const allMapRows = allMatched.flatMap(m => m.series.rows);

      return res.json({
        found: true, yearMonth: src.ym, seriesId: primary.series.seriesId,
        chiroTeamA: primary.chiroTeamA, chiroTeamB: primary.chiroTeamB,
        suggestedRoleA: primary.swapped ? "b" : "a",
        mapCount: primary.series.rows.length,
        maps: allMapRows.map(r => ({
          ...r,
          matchId: r.match_id, mapName: r.map,
          scoreA: parseInt(r.score_a) || 0, scoreB: parseInt(r.score_b) || 0,
          aStarted: r.a_started,
        })),
        players: playersRows,
        rounds: roundsRows,
      });
    }
    res.json({ found: false, message: "저장된 CSV에서 일치하는 경기를 찾을 수 없습니다" });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════════════════════
   Chiro.gg 데이터 임포트 (admin 전용)
   POST /api/admin/chiro/import   : DB 저장
   POST /api/admin/chiro/dry-run  : 미리보기 (DB 미저장)
   ══════════════════════════════════════════════════════ */
async function chiroImportCore(body, dryRun) {
  const { matchKey, league, stage, tournament, teamA, teamB, maps: mapsData } = body;
  if (!matchKey || !teamA || !teamB || !Array.isArray(mapsData) || mapsData.length === 0) {
    throw new Error("matchKey, teamA, teamB, maps 필수");
  }

  const written = [];
  const marksA = [], marksB = [];
  let totalA = 0, totalB = 0;

  for (const mapEntry of mapsData) {
    const { mapIdx, mapName, aScore, bScore, firstAttacker, players: playersRaw, rounds: roundsRaw } = mapEntry;
    if (typeof mapIdx !== "number") continue;

    /* players 에이전트 한국어 변환 */
    const playersData = {};
    for (const [slot, p] of Object.entries(playersRaw || {})) {
      if (!p || !p.name) continue;
      const agentEn = (p.agent || "").charAt(0).toUpperCase() + (p.agent || "").slice(1).toLowerCase();
      const agentKoVal = AGENT_EN_TO_KO[agentEn] || _AGENT_LOWER[(p.agent || "").toLowerCase()] || p.agent || "";
      playersData[slot] = { name: p.name, agent: agentKoVal, acs: p.acs, kda: p.kda };
    }
    if (league)     playersData._league     = league;
    if (stage)      playersData._stage      = stage;
    if (tournament) playersData._tournament = tournament;

    /* rounds 타입 변환 (Chiro outcome+winner_side → VCT Archive type) */
    const roundsArr = (roundsRaw || []).map(r => {
      let type;
      if (r.outcome === "elim")   type = r.winner_side === "atk" ? "attack_kill" : "def_kill";
      else if (r.outcome === "defuse") type = "def_defuse";
      else if (r.outcome === "boom")   type = "attack_spike";
      else if (r.outcome === "time")   type = "def_timeout";
      else                             type = "def_kill";
      return { winner: r.winner, type };
    });

    /* 맵 이름 한국어 변환 */
    const mapNameKo = MAP_EN_TO_KO[mapName] || MAP_EN_TO_KO[(mapName||"").charAt(0).toUpperCase()+(mapName||"").slice(1).toLowerCase()] || mapName || "";

    if (!dryRun) {
      const pKey = `players:${matchKey}:${mapIdx}`;
      const pVal = JSON.stringify(playersData);
      await pool.query(`INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [pKey, pVal]);
      broadcast({ type: "set", key: pKey, value: pVal });

      const rKey = `rounds:${matchKey}:${mapIdx}`;
      const rVal = JSON.stringify(roundsArr);
      await pool.query(`INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [rKey, rVal]);
      broadcast({ type: "set", key: rKey, value: rVal });

      const sKey = `stats:${matchKey}:${mapIdx}`;
      let existStats = { teamStats: [] };
      try { const sr = await pool.query("SELECT value FROM app_data WHERE key=$1",[sKey]); if(sr.rows[0]) existStats=JSON.parse(sr.rows[0].value); } catch {}
      existStats.aScore = aScore; existStats.bScore = bScore; existStats.firstAttacker = firstAttacker || null;
      const sVal = JSON.stringify(existStats);
      await pool.query(`INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [sKey, sVal]);
      broadcast({ type: "set", key: sKey, value: sVal });
    }

    /* result 집계 */
    if (aScore > bScore)      { totalA++; marksA.push("O"); marksB.push("X"); }
    else if (bScore > aScore) { totalB++; marksA.push("X"); marksB.push("O"); }
    else                      { marksA.push(""); marksB.push(""); }

    written.push({ mapIdx, mapNameKo, aScore, bScore, firstAttacker, playersCount: Object.keys(playersRaw||{}).length, roundsCount: roundsArr.length });

    /* vct_p 업데이트 */
    if (!dryRun) {
      for (const [slot, p] of Object.entries(playersData)) {
        if (slot.startsWith("_") || !p?.name || p.name === "-") continue;
        const vk = `vct_p:${p.name}`;
        let vRow = await pool.query("SELECT key,value FROM app_data WHERE lower(key)=lower($1)",[vk]);
        let vKey = vk, vData = {};
        if (vRow.rows[0]) { vKey = vRow.rows[0].key; try { vData = JSON.parse(vRow.rows[0].value); } catch {} }
        if (!vData.maps) vData.maps = [];
        const existIdx = vData.maps.findIndex(m => m.matchKey === matchKey && m.mapIdx === mapIdx);
        const entry = { matchKey, mapIdx, league: league||"", ...(stage&&{stage}), ...(tournament&&{tournament}), acs: p.acs, kda: p.kda, agent: p.agent };
        if (existIdx >= 0) vData.maps[existIdx] = entry; else vData.maps.push(entry);
        const vVal = JSON.stringify(vData);
        await pool.query(`INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [vKey, vVal]);
        broadcast({ type: "set", key: vKey, value: vVal });
      }
    }
  }

  if (!dryRun && marksA.length > 0) {
    const resultKey = `result:${matchKey}`;
    const resultVal = JSON.stringify({ scoreA: String(totalA), scoreB: String(totalB), marksA, marksB });
    await pool.query(`INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [resultKey, resultVal]);
    broadcast({ type: "set", key: resultKey, value: resultVal });

    const metaKey = `match-meta:${matchKey}`;
    const metaVal = JSON.stringify({ league: league||"", stage: stage||"", tournament: tournament||"", teamA, teamB });
    await pool.query(`INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [metaKey, metaVal]);

    /* ── veto: 플레이한 맵을 픽/디사이더 슬롯에 저장 ── */
    const DEFAULT_VETO_POOL = ["코로드","펄","어센트","바인드","어비스","선셋","브리즈"];
    const vetoMaps = [...DEFAULT_VETO_POOL];
    const PICK_SLOTS = [2, 3, 6]; // Bo3: PickA, PickB, Decider
    written.forEach((m, i) => {
      if (i < PICK_SLOTS.length) vetoMaps[PICK_SLOTS[i]] = m.mapNameKo || "";
    });
    const vetoObj = { firstBan: "A", maps: vetoMaps, sides: {}, choosers: {}, _chiroImport: true };
    const vKey = `veto:${matchKey}`;
    const vVal = JSON.stringify(vetoObj);
    await pool.query(`INSERT INTO app_data (key,value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`, [vKey, vVal]);
    broadcast({ type: "set", key: vKey, value: vVal });
  }

  return { matchKey, teamA, teamB, totalA, totalB, marksA, marksB, maps: written };
}

app.post("/api/admin/chiro/dry-run", requireAdmin, async (req, res) => {
  try { res.json(await chiroImportCore(req.body, true)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

app.post("/api/admin/chiro/import", requireAdmin, async (req, res) => {
  try {
    const result = await chiroImportCore(req.body, false);
    console.log(`[chiro] import 완료: ${result.matchKey} ${result.teamA} ${result.totalA}:${result.totalB} ${result.teamB}`);
    res.json({ ok: true, ...result });
  }
  catch (e) { res.status(400).json({ error: e.message }); }
});

async function pollAutoMatches(allEventMatches) {
  try {
    const result = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'auto-match:%'");
    const autoMatches = result.rows.map((r) => JSON.parse(r.value)).filter((m) => m.active);
    if (!autoMatches.length) return;

    for (const am of autoMatches) {
      try {
        let tsMatchId = am.thespikeMatchId;

        /* thespikeMatchId 없으면 팀 이름 퍼지 매칭으로 탐색 (하위 호환) */
        if (!tsMatchId) {
          for (const matches of Object.values(allEventMatches)) {
            const found = matches.find((m) => {
              const titles = (m.teams || []).map((t) => t.title || "");
              return titles.some(t => teamFuzzyMatch(t, am.team1)) &&
                     titles.some(t => teamFuzzyMatch(t, am.team2));
            });
            if (found) { tsMatchId = found.id; break; }
          }
          if (!tsMatchId) continue;
          am.thespikeMatchId = tsMatchId;
          await pool.query(
            `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
            [`auto-match:${am.matchKey}`, JSON.stringify(am)]
          );
        }

        const statsRes = await fetch(`https://api.thespike.gg/match/${tsMatchId}/stats`);
        if (!statsRes.ok) continue;
        const statsData = await statsRes.json();
        const maps = statsData.maps || [];

        for (let mapIdx = 0; mapIdx < maps.length; mapIdx++) {
          const map = maps[mapIdx];
          if ((am.filledMaps || []).includes(map.id)) continue; /* 이미 처리된 맵 skip */

          const ok = await processAutoMatchMap(am, map, mapIdx, tsMatchId);

          if (ok) {
            await pool.query(
              `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
              [`auto-match:${am.matchKey}`, JSON.stringify(am)]
            );
          }
        }
      } catch (e) {
        console.error(`[auto-match] ${am.team1} vs ${am.team2} 오류:`, e.message);
      }
    }
  } catch (e) {
    console.error("[auto-match] 전체 오류:", e.message);
  }
}

/* ── API: GRID 경기 데이터 프록시 (admin) ────── */
const GRID_API_KEY = "fuR5MabVCM9003VJIkXrswctfjL09EGXjaU6MVYC";
const GRID_LIVE_URL = "https://api-op.grid.gg/live-data-feed/series-state/graphql";

async function gridQuery(query) {
  const r = await fetch(GRID_LIVE_URL, {
    method: "POST",
    headers: {
      "x-api-key": GRID_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  });
  if (!r.ok) throw new Error(`GRID API ${r.status}`);
  const data = await r.json();
  if (data.errors) throw new Error(data.errors[0].message);
  return data.data;
}

app.get("/api/grid-match/:seriesId", requireAdmin, async (req, res) => {
  const { seriesId } = req.params;
  const teamA = (req.query.teamA || "").trim();
  const teamB = (req.query.teamB || "").trim();

  try {
    const data = await gridQuery(`{
      seriesState(id: "${seriesId}") {
        id
        games {
          id
          sequenceNumber
          teams {
            id
            name
            players {
              id
              name
              character { id name }
              kills
              deaths
              killAssistsGiven
            }
          }
        }
      }
    }`);

    const ss = data.seriesState;
    if (!ss) return res.status(404).json({ error: "seriesState not found" });

    const result = ss.games.map((game) => {
      const rawTeams = game.teams || [];

      /* teamA/B 힌트 기반으로 팀 순서 결정 */
      let sideA = rawTeams[0];
      let sideB = rawTeams[1];
      if (teamA && rawTeams.length === 2) {
        const matched = rawTeams.find(t => teamFuzzyMatch(t.name, teamA));
        if (matched) {
          sideA = matched;
          sideB = rawTeams.find(t => t !== matched) || rawTeams[1];
        }
      }

      function mapPlayers(team, prefix) {
        if (!team) return {};
        const out = {};
        (team.players || []).slice(0, 5).forEach((p, i) => {
          const rawName = p.name || "";
          /* GRID는 "TEAM nickname" 형식일 수 있으므로 마지막 단어만 추출 */
          const name = rawName.includes(" ") ? rawName.split(" ").pop() : rawName;
          const agentRaw = p.character?.name || "";
          const agent = AGENT_EN_TO_KO[agentRaw] || _AGENT_LOWER[agentRaw.toLowerCase()] || agentRaw;
          out[`${prefix}${i}`] = {
            name,
            agent,
            acs: null,   /* GRID는 ACS 미제공 — 수동 입력 필요 */
            kda: `${p.kills}/${p.deaths}/${p.killAssistsGiven}`,
          };
        });
        return out;
      }

      return {
        map: game.sequenceNumber,
        players: {
          ...mapPlayers(sideA, "a"),
          ...mapPlayers(sideB, "b"),
        },
        teamAName: sideA?.name || "",
        teamBName: sideB?.name || "",
      };
    });

    res.json({ seriesId, maps: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── SPA fallback (반드시 모든 API 라우트 아래에 위치) ── */
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, async () => {
  console.log(`VCT Archive server running on port ${PORT}`);

  /* ── 테스트 계정 자동 생성 (없을 때만) ── */
  try {
    const exists = await pool.query("SELECT id FROM users WHERE username='test'");
    if (exists.rows.length === 0) {
      const hash = await bcrypt.hash("cos070719!!", 10);
      await pool.query(
        "INSERT INTO users (username, password_hash, role) VALUES ('test', $1, 'test')",
        [hash]
      );
      await pool.query(
        `INSERT INTO app_data (key, value) VALUES ('coins:test', '999999')
         ON CONFLICT (key) DO UPDATE SET value='999999'`
      );
      console.log("[init] test 계정 생성 완료 (999999코인, role=test)");
    } else {
      /* 이미 있으면 role과 코인만 보정 */
      await pool.query("UPDATE users SET role='test' WHERE username='test' AND role != 'test'");
      await pool.query(
        `INSERT INTO app_data (key, value) VALUES ('coins:test', '999999')
         ON CONFLICT (key) DO NOTHING`
      );
    }
  } catch (e) {
    console.error("[init] test 계정 생성 실패:", e.message);
  }

  /* ── 배팅 마감 시각 자동 처리 (1분마다) ── */
  setInterval(async () => {
    try {
      const result = await pool.query("SELECT key, value FROM app_data WHERE key LIKE 'pred-match:%'");
      for (const row of result.rows) {
        const match = JSON.parse(row.value);
        if (match.status !== "open" || !match.deadline) continue;
        if (new Date() < new Date(match.deadline)) continue;
        match.status = "closed";
        await pool.query(
          `INSERT INTO app_data (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
          [row.key, JSON.stringify(match)]
        );
        broadcast({ type: "pred-match-update", match });
        console.log(`[pred] 경기 ${match.id} (${match.team1} vs ${match.team2}) 배팅 자동 마감`);
      }
    } catch (e) {
      console.error("[pred] 자동 마감 오류:", e.message);
    }
  }, 60 * 1000);

  /* ── auto-match 폴링 시작 ── */
  setTimeout(pollVctMatches, 10000); /* 서버 안정화 후 첫 폴링 (10초 지연) */
  setInterval(pollVctMatches, 5 * 60 * 1000); /* 5분 주기 */
  console.log("[auto-match] 폴링 시작 (1분 주기)");
});
