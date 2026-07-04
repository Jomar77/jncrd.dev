FROM python:3.11-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

RUN pip install uv

COPY pyproject.toml uv.lock ./
RUN uv pip install --system -r pyproject.toml

COPY . /app/backend

ENV PYTHONPATH=/app
CMD uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}
