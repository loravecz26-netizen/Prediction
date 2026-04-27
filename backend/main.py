from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router
import os

app = FastAPI(
    title='Oracle Prediction Engine API',
    description='AI-powered universal prediction system backend',
    version='2.0.0',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:5173',
        'http://localhost:3000',
        os.getenv('FRONTEND_URL', ''),
    ],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(router, prefix='/api')


@app.get('/health')
def health():
    return {'status': 'ok', 'version': '2.0.0'}
