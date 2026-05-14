import numpy as np
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report,
    mean_squared_error, mean_absolute_error, r2_score,
    silhouette_score,
)


def evaluate_classification(y_true, y_pred, label_enc=None) -> dict:
    """Return all classification metrics."""
    acc = accuracy_score(y_true, y_pred)
    prec = precision_score(y_true, y_pred, average="macro", zero_division=0)
    rec = recall_score(y_true, y_pred, average="macro", zero_division=0)
    f1 = f1_score(y_true, y_pred, average="macro", zero_division=0)
    cm = confusion_matrix(y_true, y_pred).tolist()

    # Per-class report
    report = classification_report(y_true, y_pred, output_dict=True, zero_division=0)
    class_names = label_enc.classes_ if label_enc else list(set(y_true))

    class_report = []
    for i, cls in enumerate(class_names):
        key = str(i) if label_enc else str(cls)
        if key in report:
            class_report.append({
                "class": str(cls),
                "precision": round(report[key]["precision"], 4),
                "recall": round(report[key]["recall"], 4),
                "f1": round(report[key]["f1-score"], 4),
                "support": int(report[key]["support"]),
            })

    metrics = {
        "Accuracy": round(acc, 4),
        "Precision": round(prec, 4),
        "Recall": round(rec, 4),
        "F1-Score": round(f1, 4),
    }
    return metrics, cm, class_report


def evaluate_regression(y_true, y_pred) -> dict:
    """Return all regression metrics."""
    mse = mean_squared_error(y_true, y_pred)
    rmse = np.sqrt(mse)
    mae = mean_absolute_error(y_true, y_pred)
    r2 = r2_score(y_true, y_pred)

    metrics = {
        "R² Score": round(r2, 4),
        "MSE": round(mse, 4),
        "RMSE": round(rmse, 4),
        "MAE": round(mae, 4),
    }
    # Actual vs predicted pairs (max 50 points for chart)
    actual_vs_pred = [
        {"actual": round(float(a), 3), "predicted": round(float(p), 3)}
        for a, p in zip(list(y_true)[:50], list(y_pred)[:50])
    ]
    return metrics, actual_vs_pred


def evaluate_clustering(X, labels, model=None) -> dict:
    """Return clustering metrics."""
    n_clusters = len(set(labels)) - (1 if -1 in labels else 0)

    sil = 0.0
    if n_clusters > 1 and len(X) > n_clusters:
        try:
            sil = round(float(silhouette_score(X, labels, sample_size=min(2000, len(X)))), 4)
        except Exception:
            sil = 0.0

    inertia = round(float(model.inertia_), 2) if hasattr(model, "inertia_") else None

    # Cluster sizes
    unique, counts = np.unique(labels, return_counts=True)
    cluster_sizes = [
        {"name": f"Cluster {int(u) + 1}", "size": int(c)}
        for u, c in zip(unique, counts)
    ]

    metrics = {
        "Silhouette Score": sil,
        "Clusters": int(n_clusters),
    }
    if inertia is not None:
        metrics["Inertia"] = inertia

    return metrics, cluster_sizes
