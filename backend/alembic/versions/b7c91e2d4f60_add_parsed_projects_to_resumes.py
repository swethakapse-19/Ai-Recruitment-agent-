"""add parsed_projects column to resumes

Revision ID: b7c91e2d4f60
Revises: 0a4852614814
Create Date: 2026-11-26
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b7c91e2d4f60"
down_revision: Union[str, Sequence[str], None] = "0a4852614814"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "resumes",
        sa.Column("parsed_projects", sa.Text(), nullable=True)
    )


def downgrade() -> None:
    op.drop_column("resumes", "parsed_projects")
