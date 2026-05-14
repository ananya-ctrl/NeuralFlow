from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.dataset import Dataset
from app.models.experiment import Experiment
from app.schemas.experiment_schemas import ExperimentRequest, ExperimentOut
from app.services.auth_service import get_current_user
from app.utils.file_utils import read_dataset
from app.ml.pipeline import run_pipeline

router = APIRouter(prefix="/api/experiments", tags=["Experiments"])

VALID_ALGORITHMS = {
    "linear_regression", "logistic_regression", "decision_tree",
    "random_forest", "knn", "svm", "naive_bayes",
    "kmeans", "pca", "xgboost",
}
VALID_PROBLEM_TYPES = {"Classification", "Regression", "Clustering"}


def _run_experiment_task(experiment_id: int, dataset_path: str,
                         algorithm: str, problem_type: str,
                         target_column: str, hyperparameters: dict,
                         db_url: str):
    """Background task — runs the full ML pipeline and saves results."""
    # Create a fresh DB session for the background thread
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker
    engine = create_engine(db_url, connect_args={"check_same_thread": False})
    BgSession = sessionmaker(bind=engine)
    db = BgSession()

    try:
        exp = db.query(Experiment).filter(Experiment.id == experiment_id).first()
        if not exp:
            return

        exp.status = "running"
        db.commit()

        df = read_dataset(dataset_path)
        result = run_pipeline(df, algorithm, problem_type, target_column, hyperparameters)

        exp.metrics = result["metrics"]
        exp.cleaning_steps = result["cleaning_steps"]
        exp.feature_importance = result["feature_importance"]
        exp.charts = result["charts"]
        exp.interpretation = result["interpretation"]
        exp.class_report = result["class_report"]
        exp.status = "complete"
        db.commit()

    except Exception as e:
        exp = db.query(Experiment).filter(Experiment.id == experiment_id).first()
        if exp:
            exp.status = "failed"
            exp.error_message = str(e)
            db.commit()
    finally:
        db.close()


@router.post("/run")
def run_experiment(
    body: ExperimentRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate inputs
    if body.algorithm not in VALID_ALGORITHMS:
        raise HTTPException(400, f"Unknown algorithm '{body.algorithm}'")
    if body.problem_type not in VALID_PROBLEM_TYPES:
        raise HTTPException(400, f"Invalid problem type '{body.problem_type}'")
    if body.problem_type in ["Classification", "Regression"] and not body.target_column:
        raise HTTPException(400, "target_column is required for Classification and Regression")

    # Verify dataset ownership
    dataset = db.query(Dataset).filter(
        Dataset.id == body.dataset_id,
        Dataset.user_id == current_user.id,
    ).first()
    if not dataset:
        raise HTTPException(404, "Dataset not found")

    # Create experiment record
    experiment = Experiment(
        user_id=current_user.id,
        dataset_id=body.dataset_id,
        algorithm=body.algorithm,
        problem_type=body.problem_type,
        target_column=body.target_column,
        hyperparameters=body.hyperparameters or {},
        status="pending",
    )
    db.add(experiment)
    db.commit()
    db.refresh(experiment)

    # Get DB URL for background task
    from app.database import DATABASE_URL

    # Run pipeline in background so API returns immediately
    background_tasks.add_task(
        _run_experiment_task,
        experiment.id,
        dataset.file_path,
        body.algorithm,
        body.problem_type,
        body.target_column,
        body.hyperparameters or {},
        DATABASE_URL,
    )

    return {"experiment_id": experiment.id, "status": "pending"}


@router.get("/{experiment_id}/results")
def get_results(
    experiment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    exp = db.query(Experiment).filter(
        Experiment.id == experiment_id,
        Experiment.user_id == current_user.id,
    ).first()
    if not exp:
        raise HTTPException(404, "Experiment not found")

    return {
        "id": exp.id,
        "status": exp.status,
        "algorithm": exp.algorithm,
        "problem_type": exp.problem_type,
        "target_column": exp.target_column,
        "hyperparameters": exp.hyperparameters,
        "metrics": exp.metrics,
        "cleaning_steps": exp.cleaning_steps,
        "feature_importance": exp.feature_importance,
        "charts": exp.charts,
        "interpretation": exp.interpretation,
        "class_report": exp.class_report,
        "error_message": exp.error_message,
        "created_at": exp.created_at,
        "dataset": {
            "filename": exp.dataset.filename,
            "rows": exp.dataset.rows,
            "columns": exp.dataset.columns,
        } if exp.dataset else None,
    }


@router.get("/history")
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    experiments = db.query(Experiment).filter(
        Experiment.user_id == current_user.id
    ).order_by(Experiment.created_at.desc()).limit(50).all()

    return [
        {
            "id": exp.id,
            "algorithm": exp.algorithm,
            "problem_type": exp.problem_type,
            "target_column": exp.target_column,
            "status": exp.status,
            "metrics": exp.metrics,
            "created_at": exp.created_at,
            "dataset": {
                "filename": exp.dataset.filename,
            } if exp.dataset else None,
        }
        for exp in experiments
    ]


@router.delete("/{experiment_id}")
def delete_experiment(
    experiment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    exp = db.query(Experiment).filter(
        Experiment.id == experiment_id,
        Experiment.user_id == current_user.id,
    ).first()
    if not exp:
        raise HTTPException(404, "Experiment not found")
    db.delete(exp)
    db.commit()
    return {"message": "Experiment deleted"}
