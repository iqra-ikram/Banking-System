FROM python:3.13-slim

# Create a user to avoid running as root (good practice, often required in some envs)
RUN useradd -m -u 1000 user

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Ensure the user owns the application directory so they can write the database file
RUN chown -R user:user /app

USER user

ENV HOME=/home/user
ENV PATH=/home/user/.local/bin:$PATH

# Hugging Face Spaces expects port 7860
EXPOSE 7860

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
