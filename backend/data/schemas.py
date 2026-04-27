from pydantic import BaseModel, Field
from typing import Any, Optional


class Variable(BaseModel):
    name: str
    description: str = ''
    type: str = 'numeric'
    weight: float = 0.0
    canAutoFind: bool = False
    searchQuery: str = ''
    unit: str = ''


class Architecture(BaseModel):
    title: str
    description: str = ''
    category: str = 'other'
    modelTypes: list[str] = []
    primaryModel: str = 'Weighted Ensemble'
    variables: list[Variable] = []
    dataSourcesNeeded: list[str] = []
    predictionOutput: str = ''
    confidenceMethod: str = ''
    sampleSize: Any = 100000
    complexity: str = 'medium'
    bettingInsight: str = ''
    keyFactors: list[str] = []


class FoundDataEntry(BaseModel):
    value: Any
    confidence: str = 'medium'
    source: str = ''
    notes: str = ''


class DataFindings(BaseModel):
    autoFoundData: dict[str, FoundDataEntry] = {}
    needsFromUser: list[dict] = []
    dataQuality: str = 'medium'
    modelReadiness: int = 50
    insights: list[str] = []


class RunModelRequest(BaseModel):
    architecture: Architecture
    dataFindings: Optional[DataFindings] = None
    userInputs: dict[str, Any] = {}


class RecalculateRequest(BaseModel):
    original: dict[str, Any]
    sliders: dict[str, float]
