import json
import re
import time
from typing import Any, Optional, Type, TypeVar

import httpx
from pydantic import BaseModel

from app.config import settings

T = TypeVar("T", bound=BaseModel)


class AIRuntimeUnavailableError(RuntimeError):
    """Raised when no eligible free AI runtime (local Ollama or free-tier API) is reachable."""


def _extract_json_block(text: str) -> str:
    text = text.strip()
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if fence_match:
        return fence_match.group(1).strip()
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        return text[start : end + 1]
    return text


class ModelAdapter:
    """
    Configurable Equal-Access AI Model Adapter.
    Supports local Ollama (open-weight models like Qwen2.5 / Mistral) and optional free-tier APIs.
    """

    def __init__(
        self,
        provider: Optional[str] = None,
        model: Optional[str] = None,
    ):
        self.provider = (provider or settings.ai_provider).lower()
        self.model = model or settings.ollama_model

    def check_ollama_health(self) -> dict[str, Any]:
        try:
            with httpx.Client(timeout=3.0) as client:
                resp = client.get(f"{settings.ollama_base_url}/api/tags")
                resp.raise_for_status()
                data = resp.json()
                models = [m.get("name") for m in data.get("models", [])]
                return {"available": True, "models": models, "base_url": settings.ollama_base_url}
        except Exception as exc:
            return {"available": False, "models": [], "error": str(exc)}

    def _call_ollama(self, system_prompt: str, user_prompt: str, model_name: str) -> str:
        payload = {
            "model": model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "format": "json",
            "stream": False,
            "options": {
                "temperature": 0.2,
                "num_predict": 2048,
            },
        }
        with httpx.Client(timeout=120.0) as client:
            resp = client.post(f"{settings.ollama_base_url}/api/chat", json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data.get("message", {}).get("content", "")

    def _call_groq_free(self, system_prompt: str, user_prompt: str) -> str:
        if not settings.groq_api_key:
            raise AIRuntimeUnavailableError("GROQ_API_KEY is not configured.")
        headers = {
            "Authorization": f"Bearer {settings.groq_api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": "llama-3.1-8b-instant",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
        }
        with httpx.Client(timeout=60.0) as client:
            resp = client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers=headers,
                json=payload,
            )
            resp.raise_for_status()
            return resp.json()["choices"][0]["message"]["content"]

    def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        schema_cls: Type[T],
    ) -> tuple[T, str, float]:
        """
        Execute inference and validate output against `schema_cls`.
        Returns (validated_model, model_used, duration_seconds).
        """
        t0 = time.perf_counter()
        raw_text = ""
        model_used = self.model

        if self.provider == "groq_free":
            try:
                raw_text = self._call_groq_free(system_prompt, user_prompt)
                model_used = "groq:llama-3.1-8b-instant"
            except Exception:
                # Fallback to local Ollama
                self.provider = "ollama"

        if self.provider == "ollama":
            health = self.check_ollama_health()
            if not health["available"]:
                raise AIRuntimeUnavailableError(
                    "Local Ollama server is not running. Start it with `ollama serve`."
                )
            available_models: list[str] = health["models"]
            chosen = self.model
            if chosen not in available_models:
                # Check prefix match or fallback model
                prefix_matches = [m for m in available_models if m.startswith(chosen.split(":")[0])]
                if prefix_matches:
                    chosen = prefix_matches[0]
                elif settings.ollama_fallback_model in available_models:
                    chosen = settings.ollama_fallback_model
                elif available_models:
                    chosen = available_models[0]
                else:
                    raise AIRuntimeUnavailableError(
                        "No Ollama models installed. Run `ollama pull qwen2.5:3b` or `ollama pull mistral`."
                    )
            model_used = f"ollama:{chosen}"
            raw_text = self._call_ollama(system_prompt, user_prompt, chosen)

        json_str = _extract_json_block(raw_text)
        try:
            parsed = json.loads(json_str)
            validated = schema_cls.model_validate(parsed)
        except Exception as exc:
            raise ValueError(f"Model output failed schema validation: {exc}\nRaw: {raw_text[:400]}")

        duration = round(time.perf_counter() - t0, 2)
        return validated, model_used, duration
