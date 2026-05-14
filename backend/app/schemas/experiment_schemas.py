from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


# ── Dataset schemas ──────────────────────────────────────────────
class DatasetOut(BaseModel):
    id: int
    filename: str
    file_type: str
    rows: Optional[int]
    columns: Optional[int]
    uploaded_at: datetime

    class Config:
        from_attributes = True


class DatasetPreview(BaseModel):
    id: int
    filename: str
    rows: int
    columns: int
    column_names: list[str]
    dtypes: dict[str, str]
    missing: dict[str, int]
    preview: list[dict]


# ── Experiment schemas ───────────────────────────────────────────
class ExperimentRequest(BaseModel):
    dataset_id: int
    algorithm: str
    problem_type: str                    # Classification / Regression / Clustering
    target_column: Optional[str] = None
    hyperparameters: Optional[dict] = {}


class ExperimentOut(BaseModel):
    id: int
    algorithm: str
    problem_type: str
    target_column: Optional[str]
    status: str
    metrics: Optional[dict]
    cleaning_steps: Optional[list]
    feature_importance: Optional[list]
    charts: Optional[dict]
    interpretation: Optional[str]
    class_report: Optional[list]
    created_at: datetime
    dataset: Optional[Any] = None

    class Config:
        from_attributes = True
