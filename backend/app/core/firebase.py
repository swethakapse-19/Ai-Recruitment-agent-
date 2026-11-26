
from pathlib import Path

import firebase_admin
from firebase_admin import credentials


# Locate the backend directory
BASE_DIR = Path(__file__).resolve().parents[2]

# Firebase service account file
SERVICE_ACCOUNT_PATH = (
    BASE_DIR
    / "credentials"
    / "firebase-service-account.json"
)


# Check whether the credentials file exists
if not SERVICE_ACCOUNT_PATH.is_file():
    raise FileNotFoundError(
        f"Firebase credentials not found: {SERVICE_ACCOUNT_PATH}"
    )


# Initialize Firebase only once
if not firebase_admin._apps:
    firebase_credentials = credentials.Certificate(
        str(SERVICE_ACCOUNT_PATH)
    )

    firebase_admin.initialize_app(firebase_credentials)


print("Firebase Admin SDK initialized successfully!")
