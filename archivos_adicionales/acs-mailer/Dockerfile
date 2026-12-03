FROM python:3.12-alpine
WORKDIR /app
COPY app.py .
EXPOSE 8090
HEALTHCHECK --interval=15s --timeout=3s --start-period=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8090/health >/dev/null 2>&1 || exit 1
CMD ["python", "app.py"]
