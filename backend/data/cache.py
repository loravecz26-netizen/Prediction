import json
import os
import hashlib
from typing import Any, Optional

try:
    import redis
    _redis_client = redis.from_url(os.getenv('REDIS_URL', 'redis://localhost:6379'), decode_responses=True)
    _redis_client.ping()
    REDIS_AVAILABLE = True
except Exception:
    REDIS_AVAILABLE = False
    _redis_client = None

_local_cache: dict[str, str] = {}


def _key(namespace: str, data: Any) -> str:
    h = hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()[:16]
    return f'oracle:{namespace}:{h}'


def get(namespace: str, data: Any) -> Optional[Any]:
    k = _key(namespace, data)
    try:
        if REDIS_AVAILABLE and _redis_client:
            val = _redis_client.get(k)
            if val:
                return json.loads(val)
        val = _local_cache.get(k)
        if val:
            return json.loads(val)
    except Exception:
        pass
    return None


def set(namespace: str, data: Any, result: Any, ttl: int = 3600) -> None:
    k = _key(namespace, data)
    serialized = json.dumps(result)
    try:
        if REDIS_AVAILABLE and _redis_client:
            _redis_client.setex(k, ttl, serialized)
        _local_cache[k] = serialized
    except Exception:
        _local_cache[k] = serialized
