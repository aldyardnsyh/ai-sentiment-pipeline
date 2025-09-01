from fastapi import FastAPI
from api.routes import data_routes, sentiment_routes, stats_routes
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="AI Sentiment API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # untuk dev, nanti bisa dibatasi
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(data_routes.router, prefix="/data", tags=["Data"])
app.include_router(sentiment_routes.router, prefix="/sentiment", tags=["Sentiment"])
app.include_router(stats_routes.router, prefix="/stats", tags=["Stats"])

@app.get("/")
def root():
    return {"message": "AI Sentiment API is running 🚀"}
