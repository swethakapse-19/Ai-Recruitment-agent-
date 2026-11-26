
from app.db.database import test_db_connection

try:
    test_db_connection()
    print("SUCCESS: FastAPI backend connected to PostgreSQL!")
except Exception as error:
    print("DATABASE CONNECTION FAILED:")
    print(error)
