import io
import base64
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")  # non-interactive backend — MUST be before pyplot import
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.decomposition import PCA

# ── Shared style ──────────────────────────────────────────────────
BG = "#0d0f14"
PANEL = "#12151d"
BORDER = "#1e2330"
TEXT = "#e8eaf0"
SUBTLE = "#8891aa"
ACCENT = "#6c8eff"
NEON = "#00e5c3"
EMBER = "#ff6b35"
PALETTE = [ACCENT, NEON, EMBER, "#a78bfa", "#f59e0b", "#ec4899"]

def _style_fig(fig, ax_or_axes):
    """Apply dark theme to any figure."""
    fig.patch.set_facecolor(BG)
    axes = ax_or_axes if isinstance(ax_or_axes, (list, np.ndarray)) else [ax_or_axes]
    for ax in np.array(axes).flat:
        ax.set_facecolor(PANEL)
        ax.tick_params(colors=SUBTLE, labelsize=9)
        ax.xaxis.label.set_color(SUBTLE)
        ax.yaxis.label.set_color(SUBTLE)
        if ax.get_title():
            ax.title.set_color(TEXT)
        for spine in ax.spines.values():
            spine.set_edgecolor(BORDER)
        ax.grid(color=BORDER, linewidth=0.5, alpha=0.6)


def _to_base64(fig) -> str:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", dpi=120, facecolor=BG)
    buf.seek(0)
    b64 = base64.b64encode(buf.read()).decode("utf-8")
    plt.close(fig)
    return b64


# ── Individual chart generators ───────────────────────────────────

def correlation_heatmap(df: pd.DataFrame) -> str:
    num_df = df.select_dtypes(include=[np.number])
    if num_df.shape[1] < 2:
        return None
    num_df = num_df.iloc[:, :15]  # limit columns
    fig, ax = plt.subplots(figsize=(max(6, num_df.shape[1] * 0.7), max(5, num_df.shape[1] * 0.6)))
    mask = np.triu(np.ones_like(num_df.corr(), dtype=bool))
    cmap = sns.diverging_palette(220, 20, as_cmap=True)
    sns.heatmap(num_df.corr(), mask=mask, annot=True, fmt=".2f", cmap=cmap,
                linewidths=0.5, linecolor=BORDER, ax=ax,
                annot_kws={"size": 8, "color": TEXT},
                cbar_kws={"shrink": 0.8})
    ax.set_title("Correlation Heatmap", fontsize=12, color=TEXT, pad=12)
    _style_fig(fig, ax)
    return _to_base64(fig)


def distribution_plot(df: pd.DataFrame, target_col: str = None) -> str:
    num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    if target_col and target_col in num_cols:
        num_cols.remove(target_col)
    cols_to_plot = num_cols[:6]
    if not cols_to_plot:
        return None
    n = len(cols_to_plot)
    ncols = min(3, n)
    nrows = (n + ncols - 1) // ncols
    fig, axes = plt.subplots(nrows, ncols, figsize=(ncols * 4, nrows * 3))
    axes = np.array(axes).flatten()
    for i, col in enumerate(cols_to_plot):
        axes[i].hist(df[col].dropna(), bins=30, color=ACCENT, alpha=0.8, edgecolor=BORDER)
        axes[i].set_title(col, color=TEXT, fontsize=9)
    for j in range(i + 1, len(axes)):
        axes[j].set_visible(False)
    fig.suptitle("Feature Distributions", color=TEXT, fontsize=12, y=1.01)
    _style_fig(fig, axes)
    plt.tight_layout()
    return _to_base64(fig)


def confusion_matrix_chart(cm: list, class_names: list = None) -> str:
    cm_arr = np.array(cm)
    fig, ax = plt.subplots(figsize=(max(4, len(cm) * 1.2), max(3.5, len(cm) * 1.1)))
    cmap = sns.light_palette(NEON, as_cmap=True)
    sns.heatmap(cm_arr, annot=True, fmt="d", cmap=cmap,
                xticklabels=class_names or range(len(cm)),
                yticklabels=class_names or range(len(cm)),
                linewidths=0.5, linecolor=BORDER, ax=ax,
                annot_kws={"size": 11, "color": BG, "weight": "bold"})
    ax.set_xlabel("Predicted", color=SUBTLE)
    ax.set_ylabel("Actual", color=SUBTLE)
    ax.set_title("Confusion Matrix", color=TEXT, fontsize=12)
    _style_fig(fig, ax)
    return _to_base64(fig)


def actual_vs_predicted_chart(actual_vs_pred: list) -> str:
    actuals = [p["actual"] for p in actual_vs_pred]
    preds = [p["predicted"] for p in actual_vs_pred]
    fig, ax = plt.subplots(figsize=(7, 5))
    ax.scatter(actuals, preds, color=ACCENT, alpha=0.7, edgecolors=BORDER, s=50)
    mn, mx = min(actuals + preds), max(actuals + preds)
    ax.plot([mn, mx], [mn, mx], color=NEON, linewidth=1.5, linestyle="--", label="Perfect fit")
    ax.set_xlabel("Actual Values")
    ax.set_ylabel("Predicted Values")
    ax.set_title("Actual vs Predicted", color=TEXT, fontsize=12)
    ax.legend(facecolor=PANEL, edgecolor=BORDER, labelcolor=TEXT, fontsize=9)
    _style_fig(fig, ax)
    return _to_base64(fig)


def feature_importance_chart(feature_names: list, importances: list) -> str:
    pairs = sorted(zip(importances, feature_names), reverse=True)[:12]
    vals, names = zip(*pairs)
    fig, ax = plt.subplots(figsize=(7, max(3, len(names) * 0.45)))
    colors = [ACCENT if v == max(vals) else f"{ACCENT}99" for v in vals]
    bars = ax.barh(names, vals, color=colors, edgecolor=BORDER, linewidth=0.5)
    ax.bar_label(bars, fmt="%.3f", color=SUBTLE, fontsize=8, padding=3)
    ax.set_xlabel("Importance")
    ax.set_title("Feature Importance", color=TEXT, fontsize=12)
    ax.invert_yaxis()
    _style_fig(fig, ax)
    plt.tight_layout()
    return _to_base64(fig)


def cluster_scatter_chart(X, labels, n_components=2) -> str:
    """Reduce to 2D with PCA and plot cluster assignments."""
    if X.shape[1] > 2:
        pca = PCA(n_components=2, random_state=42)
        X_2d = pca.fit_transform(X)
        axis_labels = [f"PC1 ({pca.explained_variance_ratio_[0]*100:.1f}%)",
                       f"PC2 ({pca.explained_variance_ratio_[1]*100:.1f}%)"]
    else:
        X_2d = X
        axis_labels = ["Feature 1", "Feature 2"]

    fig, ax = plt.subplots(figsize=(7, 5))
    unique_labels = np.unique(labels)
    for i, label in enumerate(unique_labels):
        mask = labels == label
        ax.scatter(X_2d[mask, 0], X_2d[mask, 1],
                   color=PALETTE[i % len(PALETTE)], label=f"Cluster {label + 1}",
                   alpha=0.75, s=40, edgecolors=BORDER, linewidths=0.3)
    ax.set_xlabel(axis_labels[0])
    ax.set_ylabel(axis_labels[1])
    ax.set_title("Cluster Visualization (PCA 2D)", color=TEXT, fontsize=12)
    ax.legend(facecolor=PANEL, edgecolor=BORDER, labelcolor=TEXT, fontsize=9)
    _style_fig(fig, ax)
    return _to_base64(fig)


def cluster_sizes_chart(cluster_sizes: list) -> str:
    names = [c["name"] for c in cluster_sizes]
    sizes = [c["size"] for c in cluster_sizes]
    fig, ax = plt.subplots(figsize=(6, 3.5))
    bars = ax.bar(names, sizes, color=PALETTE[:len(names)], edgecolor=BORDER, linewidth=0.5)
    ax.bar_label(bars, color=SUBTLE, fontsize=9, padding=3)
    ax.set_title("Cluster Sizes", color=TEXT, fontsize=12)
    ax.set_ylabel("Number of points")
    _style_fig(fig, ax)
    plt.tight_layout()
    return _to_base64(fig)
