"""drop leftover user_profiles table

The UserProfile model was removed (its fields moved to job_seeker_profiles and
employer_profiles), but create_all() had re-created the table after the initial
migration dropped it. Nothing in the code uses it any more.

Revision ID: b7e41f0c9a25
Revises: a3c9e7d2b104
Create Date: 2026-12-25 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b7e41f0c9a25'
down_revision: Union[str, Sequence[str], None] = 'a3c9e7d2b104'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_index('ix_user_profiles_user_id', table_name='user_profiles', if_exists=True)
    op.drop_table('user_profiles', if_exists=True)


def downgrade() -> None:
    # Recreates the empty table structure only; rows are not restored.
    op.create_table(
        'user_profiles',
        sa.Column('id', sa.VARCHAR(), nullable=False),
        sa.Column('user_id', sa.VARCHAR(), nullable=False),
        sa.Column('country', sa.VARCHAR(length=100), nullable=True),
        sa.Column('age', sa.INTEGER(), nullable=True),
        sa.Column('gender', sa.VARCHAR(length=50), nullable=True),
        sa.Column('image_url', sa.VARCHAR(), nullable=True),
        sa.Column('phone_number', sa.VARCHAR(length=30), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='user_profiles_user_id_fkey', ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id', name='user_profiles_pkey'),
    )
    op.create_index('ix_user_profiles_user_id', 'user_profiles', ['user_id'], unique=True)
