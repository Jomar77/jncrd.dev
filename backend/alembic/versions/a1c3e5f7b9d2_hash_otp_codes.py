"""hash otp codes (#8)

Store an HMAC of email and code instead of the code. Pending codes can't be
converted, so they are deleted; they expire within 10 minutes anyway and the
visitor just asks for a new one.

Revision ID: a1c3e5f7b9d2
Revises: f05014a8e6bf
Create Date: 2026-12-21 14:30:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'a1c3e5f7b9d2'
down_revision: Union[str, Sequence[str], None] = 'f05014a8e6bf'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("DELETE FROM chatbot_otps")
    with op.batch_alter_table('chatbot_otps') as batch:
        batch.alter_column('otp_code', new_column_name='code_hash', existing_type=sa.String(), existing_nullable=True)


def downgrade() -> None:
    op.execute("DELETE FROM chatbot_otps")
    with op.batch_alter_table('chatbot_otps') as batch:
        batch.alter_column('code_hash', new_column_name='otp_code', existing_type=sa.String(), existing_nullable=True)
