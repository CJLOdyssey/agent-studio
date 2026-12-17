"""通过环境变量与 .env 文件加载团队配置。"""

import os

from pydantic import BaseModel, Field

from core.infra.env import load_env_file  # noqa: E402  (导入即加载 .env)
from core.infra.logging_config import get_logger

# 统一加载器（UTF-8 显式编码、剥离行内注释、多路径候选、标准 dotenv 语义）；
# 详见 core/infra/env.py。此处不再内联解析，避免两处实现漂移。
load_env_file()

logger = get_logger(__name__)


class TeamConfig(BaseModel):
    """LLM 团队配置，使用 Pydantic 校验。"""

    model_config = {"extra": "forbid"}

    api_key: str = Field(default="", repr=False)
    api_base: str | None = Field(default=None)
    model: str = Field(default="deepseek-v4-flash", min_length=1)
    temperature: float = Field(default=0.7, ge=0.0, le=1.0)
    max_rounds: int = Field(default=5, ge=1)
    timeout: int = Field(default=120, ge=10)
    max_retries: int = Field(default=3, ge=0)
    max_requirement_length: int = Field(default=2000, ge=1, le=10000)

    def __repr__(self) -> str:
        """返回脱敏了 API 密钥的安全字符串表示。"""
        safe = self.model_dump()
        safe["api_key"] = "***" if self.api_key else "(unset)"
        return f"TeamConfig({safe})"


def load_config() -> TeamConfig:
    """从环境变量加载配置。

    注意：为向后兼容读取 DEEPSEEK_API_KEY/OPENAI_API_KEY，
    但服务端绝不将其作为兜底使用（BYOK 模式）。
    用户须通过前端密钥库配置自己的 API 密钥。
    """
    api_key = os.environ.get("DEEPSEEK_API_KEY") or os.environ.get("OPENAI_API_KEY", "")
    api_base = os.environ.get("OPENAI_BASE_URL") or None
    model = os.environ.get("OPENAI_MODEL", "deepseek-v4-flash")
    temperature = _safe_float("TEMPERATURE", 0.7)
    max_rounds = _safe_int("MAX_ROUNDS", 5)
    timeout = _safe_int("TIMEOUT", 120)
    max_retries = _safe_int("MAX_RETRIES", 3)
    max_requirement_length = _safe_int("MAX_REQUIREMENT_LENGTH", 2000)
    return TeamConfig(
        api_key=api_key,
        api_base=api_base,
        model=model,
        temperature=temperature,
        max_rounds=max_rounds,
        timeout=timeout,
        max_retries=max_retries,
        max_requirement_length=max_requirement_length,
    )


def _safe_float(key: str, default: float) -> float:
    try:
        return float(os.environ[key])
    except (KeyError, ValueError, TypeError):
        return default


def _safe_int(key: str, default: int) -> int:
    try:
        return int(os.environ[key])
    except (KeyError, ValueError, TypeError):
        return default
