from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Experiment(Base):
    __tablename__ = "experiments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    dataset_id = Column(Integer, ForeignKey("datasets.id"), nullable=False)

    algorithm = Column(String, nullable=False)
    problem_type = Column(String, nullable=False)   # Classification / Regression / Clustering
    target_column = Column(String, nullable=True)   # null for clustering
    hyperparameters = Column(JSON, default={})

    # Results stored as JSON
    metrics = Column(JSON, default={})
    cleaning_steps = Column(JSON, default=[])
    feature_importance = Column(JSON, default=[])
    charts = Column(JSON, default={})               # base64 encoded chart images
    interpretation = Column(String, nullable=True)
    class_report = Column(JSON, default=[])

    status = Column(String, default="pending")      # pending / running / complete / failed
    error_message = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="experiments")
    dataset = relationship("Dataset", back_populates="experiments")
