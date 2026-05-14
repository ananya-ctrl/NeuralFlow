import pandas as pd
from fastapi import HTTPException
import os


def read_dataset(file_path: str) -> pd.DataFrame:
    """Read any supported file format into a pandas DataFrame."""
    ext = os.path.splitext(file_path)[1].lower()

    try:
        if ext == ".csv":
            # Try different encodings and separators
            for enc in ["utf-8", "latin-1", "cp1252"]:
                try:
                    df = pd.read_csv(file_path, encoding=enc)
                    if df.shape[1] == 1:
                        df = pd.read_csv(file_path, encoding=enc, sep=";")
                    return df
                except UnicodeDecodeError:
                    continue
            raise HTTPException(400, "Could not read CSV file — unsupported encoding")

        elif ext == ".json":
            try:
                return pd.read_json(file_path)
            except Exception:
                return pd.read_json(file_path, lines=True)

        elif ext in [".xlsx", ".xls"]:
            return pd.read_excel(file_path, engine="openpyxl")

        else:
            raise HTTPException(400, f"Unsupported file type: {ext}")

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(400, f"Failed to read file: {str(e)}")


def get_dataset_preview(df: pd.DataFrame, n_rows: int = 10) -> dict:
    """Return summary statistics and a preview of the dataframe."""
    missing = {col: int(df[col].isna().sum()) for col in df.columns}
    dtypes = {col: str(df[col].dtype) for col in df.columns}

    # Replace NaN with None for JSON serialization
    preview_df = df.head(n_rows).where(pd.notnull(df.head(n_rows)), None)
    preview = preview_df.to_dict(orient="records")

    return {
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "column_names": list(df.columns),
        "dtypes": dtypes,
        "missing": missing,
        "preview": preview,
    }
