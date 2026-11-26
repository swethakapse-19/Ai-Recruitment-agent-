
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from firebase_admin import auth
from firebase_admin.exceptions import FirebaseError

# Import Firebase initialization
from app.core import firebase


# Read Bearer tokens from HTTP requests
bearer_scheme = HTTPBearer(auto_error=False)


def verify_firebase_token(
    credentials: HTTPAuthorizationCredentials | None = Depends(
        bearer_scheme
    )
):
    # Check whether the user supplied a token
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )

    try:
        # Verify the Firebase ID token
        decoded_token = auth.verify_id_token(
            credentials.credentials
        )

        return decoded_token

    except (ValueError, FirebaseError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Firebase token"
        )
