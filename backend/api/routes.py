from fastapi import APIRouter, HTTPException
from data.schemas import RunModelRequest, RecalculateRequest
from agents.model_runner import ModelRunner
from agents.recalculator import recalc_with_sliders

router = APIRouter()


@router.post('/run-model')
async def run_model(data: RunModelRequest):
    try:
        runner = ModelRunner(
            architecture=data.architecture.model_dump(),
            data_findings=data.dataFindings.model_dump() if data.dataFindings else {},
            user_inputs=data.userInputs,
        )
        result = runner.execute()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post('/recalculate')
async def recalculate(data: RecalculateRequest):
    try:
        result = recalc_with_sliders(data.original, data.sliders)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/models')
def list_models():
    return {
        'models': [
            'Monte Carlo Simulation',
            'Bayesian Network',
            'ELO Rating System',
            'Logistic Regression',
            'Weighted Ensemble',
            'Random Forest',
            'Time Series (ARIMA)',
        ]
    }
