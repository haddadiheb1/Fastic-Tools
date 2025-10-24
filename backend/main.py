from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.schema_markup import router as schema_router

app = FastAPI(
    title="Fastic Tools API",
    description="Backend API for Fastic Tools - SEO and Marketing Tools",
    version="1.0.0"
)

# Configure CORS for frontend-backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js development server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(schema_router, prefix="/api/v1", tags=["Schema Markup"])

@app.get("/")
async def root():
    return {"message": "Fastic Tools API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}