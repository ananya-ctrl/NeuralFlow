from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String, nullable=False)        # original filename shown in UI
    stored_filename = Column(String, nullable=False) # unique filename on disk
    file_path = Column(String, nullable=False)       # full path on disk
    file_type = Column(String, nullable=False)       # csv / json / xlsx
    rows = Column(Integer)
    columns = Column(Integer)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="datasets")
    experiments = relationship("Experiment", back_populates="dataset")
