from fastapi import Request
from fastapi.responses import JSONResponse
import time


async def rate_limit_middleware(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers['X-Process-Time'] = str(round(process_time * 1000, 2))
    return response
