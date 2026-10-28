from sqlalchemy.orm import Session
from app.models.schema import NsqfQualification

def get_placeholder_nsqf_data(db: Session):
    if db.query(NsqfQualification).count() == 0:
        q1 = NsqfQualification(
            nsqf_id="Q1",
            qualification_name="Domestic Data Entry Operator",
            nsqf_level="4",
            qualification_code="SSC/Q2212",
            sector="IT-ITeS",
            job_role="Data Entry",
            source_reference="NSDC Placeholder Data"
        )
        db.add(q1)
        db.commit()
