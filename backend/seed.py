"""
Seed script — run with: python seed.py
Creates 10 sample doctors and 3 sample patients with demo cases.
"""

import sys
import os

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

from app.database import SessionLocal, engine, Base
from app.models.user import User, UserRole
from app.models.patient_profile import PatientProfile
from app.models.doctor_profile import DoctorProfile
from app.models.case import Case, CaseStatus
from app.auth.jwt import hash_password

Base.metadata.create_all(bind=engine)

db = SessionLocal()

def clear_existing():
    db.query(Case).delete()
    db.query(PatientProfile).delete()
    db.query(DoctorProfile).delete()
    db.query(User).delete()
    db.commit()
    print("Cleared existing data.")

DOCTORS = [
    {
        "email": "dr.sharma@medimatch.com",
        "name": "Dr. Priya Sharma",
        "specialty": "Cardiology",
        "location": "Mumbai",
        "hospital": "Lilavati Hospital",
        "qualification": "MD, DM (Cardiology) - AIIMS Delhi",
        "experience_years": 15,
        "bio": "Interventional cardiologist with 15 years of experience. Specializes in coronary artery disease, heart failure, and preventive cardiology.",
        "rating": "4.9",
        "consultation_fee": 1500,
    },
    {
        "email": "dr.patel@medimatch.com",
        "name": "Dr. Rajesh Patel",
        "specialty": "Dermatology",
        "location": "Ahmedabad",
        "hospital": "Apollo Hospital Ahmedabad",
        "qualification": "MBBS, MD (Dermatology) - KEM Mumbai",
        "experience_years": 10,
        "bio": "Expert dermatologist specializing in acne, psoriasis, eczema, and cosmetic dermatology. Trained at leading institutions in India and abroad.",
        "rating": "4.7",
        "consultation_fee": 800,
    },
    {
        "email": "dr.rao@medimatch.com",
        "name": "Dr. Ananya Rao",
        "specialty": "Neurology",
        "location": "Bangalore",
        "hospital": "Manipal Hospital Bangalore",
        "qualification": "MBBS, MD, DM (Neurology) - NIMHANS",
        "experience_years": 12,
        "bio": "Neurologist specializing in epilepsy, stroke, migraine, and movement disorders. Fluent in Kannada, Tamil, and Hindi.",
        "rating": "4.8",
        "consultation_fee": 1200,
    },
    {
        "email": "dr.singh@medimatch.com",
        "name": "Dr. Harjeet Singh",
        "specialty": "Orthopedics",
        "location": "Delhi",
        "hospital": "Max Hospital Delhi",
        "qualification": "MBBS, MS (Orthopedics) - PGIMER",
        "experience_years": 18,
        "bio": "Senior orthopedic surgeon specializing in joint replacement, sports injuries, and spinal disorders. Performed 2000+ joint replacement surgeries.",
        "rating": "4.9",
        "consultation_fee": 1800,
    },
    {
        "email": "dr.menon@medimatch.com",
        "name": "Dr. Lakshmi Menon",
        "specialty": "General Medicine",
        "location": "Chennai",
        "hospital": "CMC Vellore",
        "qualification": "MBBS, MD (Internal Medicine) - CMC Vellore",
        "experience_years": 8,
        "bio": "General physician with expertise in diabetes management, hypertension, and infectious diseases. Strong focus on preventive care.",
        "rating": "4.6",
        "consultation_fee": 600,
    },
    {
        "email": "dr.khan@medimatch.com",
        "name": "Dr. Imran Khan",
        "specialty": "Psychiatry",
        "location": "Hyderabad",
        "hospital": "NIMHANS Hyderabad",
        "qualification": "MBBS, MD (Psychiatry) - NIMHANS Bangalore",
        "experience_years": 9,
        "bio": "Psychiatrist specializing in depression, anxiety disorders, ADHD, and addiction medicine. Offers both medication management and psychotherapy.",
        "rating": "4.8",
        "consultation_fee": 1000,
    },
    {
        "email": "dr.gupta@medimatch.com",
        "name": "Dr. Sunita Gupta",
        "specialty": "Gynecology",
        "location": "Mumbai",
        "hospital": "Breach Candy Hospital",
        "qualification": "MBBS, MS (OB/GYN) - Grant Medical College Mumbai",
        "experience_years": 20,
        "bio": "Senior gynecologist and obstetrician with expertise in high-risk pregnancies, laparoscopic surgery, and reproductive medicine.",
        "rating": "4.9",
        "consultation_fee": 1500,
    },
    {
        "email": "dr.nair@medimatch.com",
        "name": "Dr. Arun Nair",
        "specialty": "Pediatrics",
        "location": "Kochi",
        "hospital": "KIMS Hospital Kochi",
        "qualification": "MBBS, MD (Pediatrics) - Medical College Thiruvananthapuram",
        "experience_years": 11,
        "bio": "Pediatrician with special interest in developmental pediatrics, childhood asthma, and neonatal care.",
        "rating": "4.7",
        "consultation_fee": 700,
    },
    {
        "email": "dr.joshi@medimatch.com",
        "name": "Dr. Vaibhav Joshi",
        "specialty": "Endocrinology",
        "location": "Pune",
        "hospital": "Ruby Hall Clinic Pune",
        "qualification": "MBBS, MD, DM (Endocrinology) - KEM Mumbai",
        "experience_years": 13,
        "bio": "Endocrinologist specializing in diabetes mellitus, thyroid disorders, PCOD/PCOS, and adrenal diseases.",
        "rating": "4.8",
        "consultation_fee": 1200,
    },
    {
        "email": "dr.verma@medimatch.com",
        "name": "Dr. Neha Verma",
        "specialty": "Gastroenterology",
        "location": "Delhi",
        "hospital": "Fortis Escorts Delhi",
        "qualification": "MBBS, MD, DM (Gastroenterology) - AIIMS Delhi",
        "experience_years": 14,
        "bio": "Gastroenterologist with expertise in liver disease, inflammatory bowel disease, GI endoscopy, and pancreatic disorders.",
        "rating": "4.9",
        "consultation_fee": 1400,
    },
]

PATIENTS = [
    {
        "email": "patient.ravi@example.com",
        "name": "Ravi Kumar",
        "dob": "1985-03-15",
        "gender": "Male",
        "blood_group": "B+",
        "phone": "+91-9876543210",
        "location": "Mumbai",
        "cases": [
            {
                "chief_complaint": "Chest pain and shortness of breath for 3 days",
                "symptoms": "Crushing chest pain radiating to left arm, shortness of breath on exertion, mild sweating, fatigue",
                "symptom_duration": "3 days",
                "medical_history": "Hypertension (diagnosed 2018), Type 2 Diabetes (controlled)",
                "current_medicines": "Metformin 500mg twice daily, Amlodipine 5mg once daily",
                "allergies": "Penicillin",
                "additional_notes": "Family history of heart disease - father had heart attack at 58",
                "suggested_specialty": "Cardiology",
                "urgency_flag": True,
            }
        ],
    },
    {
        "email": "patient.priya@example.com",
        "name": "Priya Nambiar",
        "dob": "1995-07-22",
        "gender": "Female",
        "blood_group": "A+",
        "phone": "+91-9123456789",
        "location": "Bangalore",
        "cases": [
            {
                "chief_complaint": "Persistent skin rash and itching for 2 weeks",
                "symptoms": "Red, scaly patches on elbows and knees, intense itching, some flaking",
                "symptom_duration": "2 weeks",
                "medical_history": "No significant past medical history",
                "current_medicines": "None",
                "allergies": "Sulfa drugs",
                "additional_notes": "Tried over-the-counter hydrocortisone cream — minimal relief",
                "suggested_specialty": "Dermatology",
                "urgency_flag": False,
            },
            {
                "chief_complaint": "Severe headaches and visual disturbances",
                "symptoms": "Throbbing headache on one side, nausea, sensitivity to light, occasional visual aura before headache",
                "symptom_duration": "Recurring for 6 months, worsening",
                "medical_history": "Occasional migraines since college",
                "current_medicines": "Ibuprofen as needed",
                "allergies": "None known",
                "additional_notes": "Missing work due to frequency — 3-4 attacks per month",
                "suggested_specialty": "Neurology",
                "urgency_flag": False,
            },
        ],
    },
    {
        "email": "patient.amit@example.com",
        "name": "Amit Sharma",
        "dob": "1970-11-08",
        "gender": "Male",
        "blood_group": "O+",
        "phone": "+91-9988776655",
        "location": "Delhi",
        "cases": [
            {
                "chief_complaint": "Severe knee pain and difficulty walking",
                "symptoms": "Pain in both knees, worse in the morning and after climbing stairs, swelling, occasional creaking sound",
                "symptom_duration": "8 months, progressively worsening",
                "medical_history": "Osteoarthritis (mild, diagnosed 2021), obesity (BMI 32)",
                "current_medicines": "Diclofenac gel topically, Calcium + Vitamin D supplements",
                "allergies": "None",
                "additional_notes": "X-ray done 3 months ago showed moderate joint space narrowing",
                "suggested_specialty": "Orthopedics",
                "urgency_flag": False,
            }
        ],
    },
]


def seed():
    clear_existing()

    # Seed doctors
    print("Seeding doctors...")
    for doc_data in DOCTORS:
        user = User(
            email=doc_data["email"],
            password_hash=hash_password("Doctor@123"),
            role=UserRole.doctor,
        )
        db.add(user)
        db.flush()

        profile = DoctorProfile(
            user_id=user.id,
            name=doc_data["name"],
            specialty=doc_data["specialty"],
            location=doc_data["location"],
            hospital=doc_data["hospital"],
            qualification=doc_data["qualification"],
            experience_years=doc_data["experience_years"],
            bio=doc_data["bio"],
            rating=doc_data["rating"],
            consultation_fee=doc_data["consultation_fee"],
            available=True,
        )
        db.add(profile)
        print(f"  ✓ {doc_data['name']} — {doc_data['specialty']}, {doc_data['location']}")

    db.commit()

    # Seed patients + cases
    print("\nSeeding patients...")
    for pat_data in PATIENTS:
        user = User(
            email=pat_data["email"],
            password_hash=hash_password("Patient@123"),
            role=UserRole.patient,
        )
        db.add(user)
        db.flush()

        from datetime import date
        dob = date.fromisoformat(pat_data["dob"])
        profile = PatientProfile(
            user_id=user.id,
            name=pat_data["name"],
            dob=dob,
            gender=pat_data["gender"],
            blood_group=pat_data["blood_group"],
            phone=pat_data["phone"],
            location=pat_data["location"],
        )
        db.add(profile)
        db.flush()

        for case_data in pat_data["cases"]:
            llm_summary = {
                "chief_complaint": case_data["chief_complaint"],
                "symptom_timeline": f"Symptoms started {case_data['symptom_duration']} ago and have been progressing.",
                "relevant_history": case_data.get("medical_history", ""),
                "current_medications": case_data.get("current_medicines", ""),
                "allergies": case_data.get("allergies", ""),
                "suggested_specialty": case_data["suggested_specialty"],
                "specialty_reasoning": f"Symptoms are consistent with {case_data['suggested_specialty']} evaluation.",
                "urgency_flag": case_data["urgency_flag"],
                "urgency_level": "emergency" if case_data["urgency_flag"] else "routine",
                "urgency_reason": "Chest pain with radiation to left arm in a patient with cardiac risk factors requires immediate evaluation." if case_data["urgency_flag"] else "",
                "doctor_summary": f"Patient {pat_data['name']} presents with {case_data['chief_complaint'].lower()}. {case_data['symptoms']}. Duration: {case_data['symptom_duration']}. Relevant history: {case_data.get('medical_history', 'None')}. Current medications: {case_data.get('current_medicines', 'None')}.",
                "key_findings_from_documents": "",
                "disclaimer": "AI organizes information only. Only a licensed doctor makes medical decisions.",
            }

            case = Case(
                patient_id=profile.id,
                chief_complaint=case_data["chief_complaint"],
                symptoms=case_data["symptoms"],
                symptom_duration=case_data["symptom_duration"],
                medical_history=case_data.get("medical_history"),
                current_medicines=case_data.get("current_medicines"),
                allergies=case_data.get("allergies"),
                additional_notes=case_data.get("additional_notes"),
                suggested_specialty=case_data["suggested_specialty"],
                urgency_flag=case_data["urgency_flag"],
                urgency_reason=llm_summary["urgency_reason"],
                llm_summary=llm_summary,
                status=CaseStatus.completed,
            )
            db.add(case)

        print(f"  ✓ {pat_data['name']} — {len(pat_data['cases'])} case(s)")

    db.commit()
    print("\n✅ Seed complete!")
    print("\n📋 Demo credentials:")
    print("  Patients (password: Patient@123):")
    for p in PATIENTS:
        print(f"    {p['email']}")
    print("  Doctors (password: Doctor@123):")
    for d in DOCTORS:
        print(f"    {d['email']}")


if __name__ == "__main__":
    seed()
    db.close()
