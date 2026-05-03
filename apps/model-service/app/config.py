import os
from typing import Optional

class Config:
    # NVIDIA
    NVIDIA_API_KEY: Optional[str] = os.getenv("NVIDIA_API_KEY")
    NVIDIA_REASONING_MODEL: str = os.getenv("NVIDIA_REASONING_MODEL", "z-ai/glm4.7")
    NVIDIA_CODER_MODEL: str = os.getenv("NVIDIA_CODER_MODEL", "qwen/qwen3-coder-480b-a35b-instruct")
    
    # Service
    PORT: int = int(os.getenv("PORT", "8100"))
    HOST: str = os.getenv("HOST", "0.0.0.0")
    
    # Other services
    RLM_RUNTIME_URL: str = os.getenv("RLM_RUNTIME_URL", "http://rlm-runtime:8787")

config = Config()
