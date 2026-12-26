"""add failed_attempts to email verification codes

Revision ID: a3c9e7d2b104
Revises: f1d5ba6ad456
Create Date: 2026-12-24 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a3c9e7d2b104'
down_revision: Union[str, Sequence[str], None] = 'f1d5ba6ad456'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'email_verification_codes',
        sa.Column('failed_attempts', sa.Integer(), nullable=False, server_default='0'),
    )


def downgrade() -> None:
    op.drop_column('email_verification_codes', 'failed_attempts')
