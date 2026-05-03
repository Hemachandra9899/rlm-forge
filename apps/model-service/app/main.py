import os
from typing import Optional, Literal, List, Dict, Any

from fastapi import FastAPI
from pydantic import BaseModel
from langchain_nvidia_ai_endpoints import ChatNVIDIA
from app.config import config

app = FastAPI(title="RLM Forge NVIDIA Model Service", version="0.1.0")


class ChatRequest(BaseModel):
    messages: List[Dict[str, str]]
    mode: Literal["reasoning", "coding"] = "reasoning"
    temperature: Optional[float] = None
    top_p: Optional[float] = None
    max_tokens: Optional[int] = None


@app.get("/health")
def health():
    return {"status": "ok", "service": "model-service", "provider": "nvidia"}


@app.get("/models")
def models():
    # Useful for validating what your NVIDIA credentials currently expose.
    models = ChatNVIDIA.get_available_models()
    return [
        {
            "id": getattr(m, "id", None),
            "supports_tools": getattr(m, "supports_tools", None),
        }
        for m in models
    ]


@app.post("/chat")
def chat(req: ChatRequest):
    if req.mode == "coding":
        model = config.NVIDIA_CODER_MODEL
        temperature = req.temperature if req.temperature is not None else 0.7
        top_p = req.top_p if req.top_p is not None else 0.8
        max_tokens = req.max_tokens if req.max_tokens is not None else 4096

        client = ChatNVIDIA(
            model=model,
            api_key=config.NVIDIA_API_KEY,
            temperature=temperature,
            top_p=top_p,
            max_tokens=max_tokens,
        )
    else:
        model = config.NVIDIA_REASONING_MODEL
        temperature = req.temperature if req.temperature is not None else 1.0
        top_p = req.top_p if req.top_p is not None else 1.0
        max_tokens = req.max_tokens if req.max_tokens is not None else 16384

        client = ChatNVIDIA(
            model=model,
            api_key=config.NVIDIA_API_KEY,
            temperature=temperature,
            top_p=top_p,
            max_tokens=max_tokens,
            extra_body={
                "chat_template_kwargs": {
                    "enable_thinking": True,
                    "clear_thinking": False,
                }
            },
        )

    reasoning_parts = []
    content_parts = []

    for chunk in client.stream(req.messages):
        if chunk.additional_kwargs and "reasoning_content" in chunk.additional_kwargs:
            reasoning_parts.append(chunk.additional_kwargs["reasoning_content"])
        if chunk.content:
            content_parts.append(chunk.content)

    return {
        "model": model,
        "mode": req.mode,
        "reasoning": "".join(reasoning_parts),
        "content": "".join(content_parts),
    }
