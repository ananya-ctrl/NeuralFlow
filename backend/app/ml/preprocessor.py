import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler, OrdinalEncoder
from typing import Tuple

# Algorithms that DO need feature scaling
NEEDS_SCALING = {
    "linear_regression", "logistic_regression",
    "knn", "svm", "kmeans", "pca"
}

# Algorithms that prefer ordinal over one-hot (avoids dimension explosion)
TREE_BASED = {
    "decision_tree", "random_forest", "xgboost", "naive_bayes"
}


def preprocess(
    df: pd.DataFrame,
    target_column: str | None,
    algorithm: str,
    problem_type: str,
) -> Tuple[pd.DataFrame, list, dict | None, LabelEncoder | None]:
    """
    Full preprocessing pipeline.

    Returns:
        df_clean     - preprocessed DataFrame
        steps        - list of human-readable cleaning step strings
        scaler_info  - dict with scaler object and columns, or None
        label_enc    - LabelEncoder used on target (for inverse_transform), or None
    """
    steps = []
    df = df.copy()

    # ── 1. Remove duplicate rows ─────────────────────────────────
    n_dupes = df.duplicated().sum()
    if n_dupes > 0:
        df.drop_duplicates(inplace=True)
        df.reset_index(drop=True, inplace=True)
        steps.append(f"Removed {n_dupes} duplicate row(s)")

    # ── 2. Separate target column ─────────────────────────────────
    target_series = None
    if target_column and target_column in df.columns:
        target_series = df[target_column].copy()
        features_df = df.drop(columns=[target_column])
    else:
        features_df = df.copy()

    # ── 3. Identify numerical vs categorical columns ──────────────
    num_cols = features_df.select_dtypes(include=[np.number]).columns.tolist()
    cat_cols = features_df.select_dtypes(include=["object", "category"]).columns.tolist()

    # Also treat low-cardinality integer columns as categorical
    for col in num_cols[:]:
        if features_df[col].nunique() <= 10 and features_df[col].nunique() > 1:
            cat_cols.append(col)
            num_cols.remove(col)

    # ── 4. Handle missing values ──────────────────────────────────
    filled_num = 0
    for col in num_cols:
        n_missing = features_df[col].isna().sum()
        if n_missing > 0:
            features_df[col].fillna(features_df[col].median(), inplace=True)
            filled_num += n_missing

    filled_cat = 0
    for col in cat_cols:
        n_missing = features_df[col].isna().sum()
        if n_missing > 0:
            mode_val = features_df[col].mode()
            fill_val = mode_val[0] if len(mode_val) > 0 else "Unknown"
            features_df[col].fillna(fill_val, inplace=True)
            filled_cat += n_missing

    # Handle missing in target
    if target_series is not None:
        n_target_missing = target_series.isna().sum()
        if n_target_missing > 0:
            if target_series.dtype == object:
                target_series.fillna(target_series.mode()[0], inplace=True)
            else:
                target_series.fillna(target_series.median(), inplace=True)
            steps.append(f"Filled {n_target_missing} missing value(s) in target column")

    if filled_num > 0:
        steps.append(f"Filled {filled_num} missing numerical value(s) with column median")
    if filled_cat > 0:
        steps.append(f"Filled {filled_cat} missing categorical value(s) with column mode")

    # ── 5. Encode categorical feature columns ─────────────────────
    if cat_cols:
        if algorithm in TREE_BASED:
            # Ordinal encoding — keeps single column, works for trees
            oe = OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)
            features_df[cat_cols] = oe.fit_transform(features_df[cat_cols])
            steps.append(f"Applied Ordinal Encoding to {len(cat_cols)} categorical column(s): {', '.join(cat_cols)}")
        else:
            # One-hot encoding for linear/distance-based models
            features_df = pd.get_dummies(features_df, columns=cat_cols, drop_first=True)
            steps.append(f"Applied One-Hot Encoding to {len(cat_cols)} categorical column(s): {', '.join(cat_cols)}")

    # ── 6. Encode target column ───────────────────────────────────
    label_enc = None
    if target_series is not None and problem_type == "Classification":
        if target_series.dtype == object or target_series.dtype.name == "category":
            label_enc = LabelEncoder()
            target_series = pd.Series(
                label_enc.fit_transform(target_series),
                name=target_column
            )
            steps.append(f"Encoded target column '{target_column}' using Label Encoding ({len(label_enc.classes_)} classes: {list(label_enc.classes_[:5])}{'...' if len(label_enc.classes_) > 5 else ''})")

    # ── 7. Scale numerical features ───────────────────────────────
    scaler_info = None
    if algorithm in NEEDS_SCALING and num_cols:
        # Re-get num_cols from current features_df (after encoding)
        current_num_cols = features_df.select_dtypes(include=[np.number]).columns.tolist()
        if current_num_cols:
            scaler = StandardScaler()
            features_df[current_num_cols] = scaler.fit_transform(features_df[current_num_cols])
            scaler_info = {"scaler": scaler, "columns": current_num_cols}
            steps.append(f"Applied StandardScaler to {len(current_num_cols)} numerical feature(s)")

    # ── 8. Rebuild full dataframe ─────────────────────────────────
    if target_series is not None:
        df_clean = features_df.copy()
        df_clean[target_column] = target_series.values
    else:
        df_clean = features_df.copy()

    # ── 9. Final info ─────────────────────────────────────────────
    steps.append(
        f"Final dataset shape: {df_clean.shape[0]} rows × {df_clean.shape[1]} columns"
    )

    return df_clean, steps, scaler_info, label_enc
