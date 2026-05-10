from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

# Patient table
class Patient(db.Model):
    __tablename__ = 'patient'  # Add explicit table name

    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    phone = db.Column(db.String(20))
    age = db.Column(db.Integer, nullable=False)
    gender = db.Column(db.String(20), nullable=False)
    avatar_url = db.Column(db.Text)
    plan_label = db.Column(db.String(120), default='Patient Account')
    bio = db.Column(db.Text)
    registered_on = db.Column(db.DateTime, default=datetime.utcnow)

    # Add relationship
    appointments = db.relationship('Appointment', backref='patient', lazy=True, cascade="all, delete-orphan")
    health_reports = db.relationship('HealthReport', backref='patient', lazy=True, cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Patient {self.id} {self.email}>"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def to_dict(self):
        return {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': self.full_name,
            'email': self.email,
            'phone': self.phone,
            'age': self.age,
            'gender': self.gender,
            'avatar_url': self.avatar_url,
            'plan_label': self.plan_label,
            'bio': self.bio,
            'registered_on': self.registered_on.isoformat() if self.registered_on else None,
        }

# Appointment table
class Appointment(db.Model):
    __tablename__ = 'appointment'  # Add explicit table name

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    doctor_name = db.Column(db.String(100), nullable=False)
    appointment_date = db.Column(db.DateTime, nullable=False)
    symptoms = db.Column(db.String(500))
    status = db.Column(db.String(50), default='Scheduled')

    def __repr__(self):
        return f"<Appointment {self.id} for patient {self.patient_id}>"

    @property
    def is_upcoming(self):
        return bool(self.appointment_date and self.appointment_date >= datetime.utcnow())

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'doctor_name': self.doctor_name,
            'appointment_date': self.appointment_date.isoformat() if self.appointment_date else None,
            'symptoms': self.symptoms,
            'status': self.status,
            'is_upcoming': self.is_upcoming,
        }


class HealthReport(db.Model):
    __tablename__ = 'health_report'

    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    risk_level = db.Column(db.String(20), default='Low', nullable=False)
    heart_rate = db.Column(db.Float, default=72)
    temperature = db.Column(db.String(20), default='98.6 F')
    bmi = db.Column(db.Float, default=23.2)
    active_symptoms_count = db.Column(db.Integer, default=0)
    upcoming_appointments = db.Column(db.Integer, default=0)
    clinical_note = db.Column(db.String(500), default='No note available.')

    def __repr__(self):
        return f"<HealthReport {self.id} for patient {self.patient_id}>"

    def to_dict(self):
        return {
            'id': self.id,
            'patient_id': self.patient_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'risk_level': self.risk_level,
            'heart_rate': self.heart_rate,
            'temperature': self.temperature,
            'bmi': self.bmi,
            'active_symptoms_count': self.active_symptoms_count,
            'upcoming_appointments': self.upcoming_appointments,
            'clinical_note': self.clinical_note,
        }
