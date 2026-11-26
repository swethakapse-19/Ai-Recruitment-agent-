
import os
import json
from pathlib import Path

import firebase_admin
from firebase_admin import credentials


# Locate the backend directory
BASE_DIR = Path(__file__).resolve().parents[2]


# Initialize Firebase only once
if not firebase_admin._apps:

    # Production: Load credentials from environment variable
    service_account_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON")

    if service_account_json:
        try:
            service_account_info = json.loads(service_account_json)

            firebase_credentials = credentials.Certificate(
                service_account_info
            )

        except (json.JSONDecodeError, ValueError) as exc:
            raise RuntimeError(
                "Invalid Firebase service account configuration."
            ) from exc

    else:
        # Local development: Load credentials from JSON file
        SERVICE_ACCOUNT_PATH = (
            BASE_DIR
            / "credentials"
            / "firebase-service-account.json"
        )

        if not SERVICE_ACCOUNT_PATH.is_file():
            raise FileNotFoundError(
                "Firebase credentials are not configured. "
                "Set FIREBASE_SERVICE_ACCOUNT_JSON or provide "
                "the local service-account JSON file."
            )

        firebase_credentials = credentials.Certificate(
            str(SERVICE_ACCOUNT_PATH)
        )

    # Initialize Firebase Admin SDK
    firebase_admin.initialize_app(firebase_credentials)


print("Firebase Admin SDK initialized successfully!")
