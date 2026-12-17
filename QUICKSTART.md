# 🚀 快速启动指南

项目有三种启动方式，每种使用不同的端口，一眼可区分。

| # | 方式 | 后端 | 前端 | 数据库 | Redis |
|---|------|------|------|--------|-------|
| 1 | 🐳 本地 Docker | **8080** | **5173** | Docker | Docker |
| 2 | 🔀 混合模式 | **8091** | **5177** | Docker | Docker |
| 3 | ☁️ 云 Docker | 远程 | 远程 | 远程 | 远程 |

---

## 1. 🐳 本地 Docker（全部容器化）

> 一行命令跑起全部服务，无需手动安装。

```bash
cp .env.example .env
# 编辑 .env，DEEPSEEK_API_KEY 必须配置

docker compose -f docker/compose.base.yml -f docker/compose.local.yml up -d
```

| 服务 | 访问地址 |
|------|---------|
| 前端 | http://localhost:5173 |
| 后端 API | http://localhost:8080 |
| 后端健康检查 | http://localhost:8080/api/health |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

---

## 2. 🔀 混合模式（Docker 数据库 + 本地代码）

> Docker 跑 PostgreSQL 和 Redis，后端由 **systemd user service** 守护，前端在本机运行享受热更新。
>
> **⚠️ 后端始终用 systemd 管理（或备用脚本 `make dev-backend`），不要手敲 `uvicorn`。**
> 手敲会绕过端口检测 + pidfile 防护，可能产生孤儿进程导致 CPU 过载。

```bash
# ① 启动数据库
docker compose -f docker/compose.base.yml -f docker/compose.local.yml up -d postgres redis

# ② 复制环境变量
cp .env.example .env
# 编辑 .env，确保 DEEPSEEK_API_KEY 已配置
# DATABASE_URL 和 REDIS_URL 指向 localhost 默认端口即可
# 可观测性系统默认开启（OBSERVABILITY_ENABLED=1），磁盘低于 100MB 自动停止写入

# ③ 后端 API（端口 8091，systemd 守护）— 推荐方式
systemctl --user restart agent-studio-backend   # 重启
systemctl --user status  agent-studio-backend   # 状态
journalctl --user -u agent-studio-backend -f    # 实时日志
# 服务文件：~/.config/systemd/user/agent-studio-backend.service（已 enable，Restart=always 崩溃自动拉起）
# 备用（无 systemd）：make dev-backend  或  PORT=8082 make dev-backend（E2E 专用）

# ④ 前端开发服务器（端口 5177，热更新；vite proxy 已指向 8091）
cd frontend && npm run dev
# → http://localhost:5177
```

### 启动问题排查

```bash
# 健康检查（含 CPU 时间 + 孤儿进程扫描）
make health PORT=8091

# 查看端口占用
ss -tlnp | grep -E "808[0-9]|8091"

# 查找孤儿进程（PPID=1 的 python 进程）
ps --ppid 1 -o pid,%cpu,etime,args | grep python

# 查看后端日志
journalctl --user -u agent-studio-backend -f

# 强制清理端口
fuser -k 8091/tcp
```

---

## 3. ☁️ 云 Docker（生产部署）

> 部署到远程服务器。

```bash
docker compose -f docker/compose.base.yml -f docker/compose.prod.yml pull
docker compose -f docker/compose.base.yml -f docker/compose.prod.yml up -d --force-recreate
```

| 服务 | 地址 |
|------|------|
| 前端 | https://your-domain.com/ |
| 后端 API | https://your-domain.com:8080 |

---

## 4. 🚀 PaaS 一键部署

> 仓库根目录的 `render.yaml`（Render Blueprint）拉起 Postgres + API + Celery；
> 导入后在 Dashboard 补 secrets（Upstash Redis 连接串、API keys）。

```bash
# render.com → Dashboard → New + Blueprint → 指向本仓库根目录
# 前端挂 Vercel / Netlify（SPA 静态 + rewrites 到后端域名），
# CORS_ORIGIN 填前端域名
```

| 服务 | 平台 |
|------|------|
| 数据库 | Render Postgres（镜像 compose 的 pgvector/pg16） |
| Redis | Upstash（serverless，串填 REDIS_URL） |
| 后端 API / Celery / beat | Render worker/web（Docker，部署自动跑迁移） |
| 前端 | Vercel / Netlify（SPA 静态） |

> Railway / Fly.io：`railway launch` / `fly launch` 从仓库根起
> （monorepo 需各服务指定 rootDir）。

---

## ⚙️ 注意事项

- 混合模式启动前需先安装依赖（唯一来源：pyproject.toml + uv.lock）：
  - `uv sync`（推荐；含开发工具）或 `uv sync --extra dev`（仅运行时+测试工具）
  - 前端：`cd frontend && npm install`
- 环境变量：`.env` 由应用启动时自动加载（优先级：Shell 环境变量 > .env）。
  与文档一致的位置是**仓库根目录**（`cp .env.example .env` 即落点）；
  历史部署若放在 `backend/src/.env` 也仍兼容。行内注释（`KEY=v  # 说明`）
  与 UTF-8 编码均已支持，Windows 无需设置 `PYTHONUTF8`。
- 代理配置：前端 Vite 开发服务器通过 `VITE_API_BASE_URL` 指定后端地址（默认 http://localhost:8091，混合模式开箱即用）；生产环境通过 nginx 反向代理。
- ⚠️ Windows 手动启动后端时需带 `PYTHONPATH=backend/src`：
  `PYTHONPATH=backend/src .venv/Scripts/python.exe -m uvicorn core.app:app --port 8091`
  （正式环境请优先 systemd / `make dev-backend`，脚本已内置路径）
- 🪟 Windows 裸机一键启动（可选本地脚本，不入库）：`ops/start-dev.ps1`
  自动起 PG/Redis/建库迁移/后端/Celery/前端 + 健康轮询；用法见脚本头部注释。
  Linux/macOS 不用它，走上方 systemd / Makefile / Docker 路径。
- 生产部署不要用本指南的混合模式：直接 `docker compose -f docker/compose.base.yml -f docker/compose.prod.yml up -d`
