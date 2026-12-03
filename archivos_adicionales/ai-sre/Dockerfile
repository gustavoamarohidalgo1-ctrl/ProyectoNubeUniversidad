FROM python:3.12-alpine

WORKDIR /app
COPY app.py .

EXPOSE 8091

HEALTHCHECK --interval=20s --timeout=5s --retries=3 \
  CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8091/health', timeout=3)"

CMD ["python3", "-u", "app.py"]
