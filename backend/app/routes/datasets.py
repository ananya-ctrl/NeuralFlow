from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.dataset import Dataset
from app.schemas.experiment_schemas import DatasetOut, DatasetPreview
from app.services.auth_service import get_current_user
from app.utils.file_utils import read_dataset, get_dataset_preview
import os, uuid, shutil
from dotenv import load_dotenv

load_dotenv()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
MAX_FILE_MB = int(os.getenv("MAX_FILE_SIZE_MB", 50))
ALLOWED_EXTENSIONS = {".csv", ".json", ".xlsx", ".xls"}

router = APIRouter(prefix="/api/datasets", tags=["Datasets"])


@router.post("/upload")
def upload_dataset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate extension
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"Unsupported file type '{ext}'. Allowed: CSV, JSON, Excel")

    # Validate file size
    content = file.file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > MAX_FILE_MB:
        raise HTTPException(400, f"File too large ({size_mb:.1f} MB). Maximum is {MAX_FILE_MB} MB")

    # Save to disk with unique name
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, stored_name)
    with open(file_path, "wb") as f:
        f.write(content)

    # Read and get basic stats
    try:
        df = read_dataset(file_path)
    except Exception as e:
        os.remove(file_path)
        raise HTTPException(400, f"Could not parse file: {str(e)}")

    # Save metadata to database
    dataset = Dataset(
        user_id=current_user.id,
        filename=file.filename,
        stored_filename=stored_name,
        file_path=file_path,
        file_type=ext.lstrip("."),
        rows=int(df.shape[0]),
        columns=int(df.shape[1]),
    )
    db.add(dataset)
    db.commit()
    db.refresh(dataset)

    # Return preview along with the dataset id
    preview_data = get_dataset_preview(df, n_rows=10)
    return {
        "id": dataset.id,
        "filename": dataset.filename,
        "file_type": dataset.file_type,
        "rows": dataset.rows,
        "columns": dataset.columns,
        **preview_data,
    }


@router.get("/{dataset_id}/preview", response_model=DatasetPreview)
def preview_dataset(
    dataset_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dataset = db.query(Dataset).filter(
        Dataset.id == dataset_id,
        Dataset.user_id == current_user.id
    ).first()
    if not dataset:
        raise HTTPException(404, "Dataset not found")

    df = read_dataset(dataset.file_path)
    preview_data = get_dataset_preview(df, n_rows=10)
    return {"id": dataset.id, "filename": dataset.filename, **preview_data}


@router.get("/", response_model=list[DatasetOut])
def list_datasets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Dataset).filter(Dataset.user_id == current_user.id)\
             .order_by(Dataset.uploaded_at.desc()).all()


@router.delete("/{dataset_id}")
def delete_dataset(
    dataset_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dataset = db.query(Dataset).filter(
        Dataset.id == dataset_id,
        Dataset.user_id == current_user.id
    ).first()
    if not dataset:
        raise HTTPException(404, "Dataset not found")

    # Remove file from disk
    if os.path.exists(dataset.file_path):
        os.remove(dataset.file_path)

    db.delete(dataset)
    db.commit()
    return {"message": "Dataset deleted"}
