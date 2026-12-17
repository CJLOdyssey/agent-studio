"""统一的 .env 加载器 —— 供 database.py / config.py 等模块共享。

设计要点：
  - 候选路径按优先级搜索，命中第一个存在的文件：仓库根 .env（文档约定
    QUICKSTART 的 `cp .env.example .env` 落点）→ backend/src/.env（历史
    兼容）→ backend/.env。已存在的旧部署不受影响。
  - 显式 encoding="utf-8"：Windows 中文 locale 下 read_text() 默认 GBK，
    遇到 UTF-8 注释字符会 UnicodeDecodeError 导致启动崩溃。
  - 剥离行内注释（`KEY=value  # 注释`）：应用自身的 Python 解析器此前把
    `300  # type: int` 整个当值，int() 直接 ValueError。仅当 `#` 出现在
    空白之后时才视为注释；若值本身含 ` #`（如 CSP 片段），改在 .env 中
    单独成行或去掉空格。
  - 标准 dotenv 语义：绝不覆盖已存在的环境变量 —— 测试夹具在导入 core
    模块前设置的值优先于 .env。
"""

import os
import re
from pathlib import Path

# 本模块位于 backend/src/core/infra/，五级上级即仓库根。
_REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent.parent
_ENV_CANDIDATES = (
    _REPO_ROOT / ".env",              # 主路径：仓库根（与文档一致）
    _REPO_ROOT / "backend" / "src" / ".env",  # 兼容：历史加载位置
    _REPO_ROOT / "backend" / ".env",  # 兼容：更旧的加载位置
)

_INLINE_COMMENT = re.compile(r"\s+#.*$")


def load_env_file() -> None:
    """加载第一个存在的候选 .env（幂等：重复调用因 setdefault 语义为 no-op）。"""
    env_path = next((p for p in _ENV_CANDIDATES if p.is_file()), None)
    if env_path is None:
        return

    for line in env_path.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        # 先剥行内注释再剥引号：# 前必须有空白才算注释（同 python-dotenv），
        # 因此 `va#lue` 这类值不受影响。
        value = _INLINE_COMMENT.sub("", value.strip()).rstrip()
        value = value.strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


# 模块导入时即加载（保持既有行为：core 模块导入链中的副作用）。
load_env_file()
