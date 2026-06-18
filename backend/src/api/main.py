from fastapi import FastAPI

app = FastAPI(
    title="Enterprise Deployment & CI/CD Dashboard API",
    version="1.0.0",
)


@app.get("/")
def root():

    return {
        "message": "Enterprise Deployment API Running"
    }