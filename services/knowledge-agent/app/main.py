from hashlib import sha256
from pathlib import Path

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI(title="AI-Native Knowledge Agent", version="0.1.0")


class SourceManifest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    schema_version: str = Field(alias="schemaVersion", min_length=1)
    correlation_id: str = Field(alias="correlationId", min_length=1)
    system_key: str = Field(alias="systemKey", pattern=r"^[a-z][a-z0-9-]*$")
    project_id: str
    domain_id: str
    knowledge_space: str
    file_name: str
    content_hash: str = Field(pattern=r"^sha256:")
    status: str = "draft"


class IngestRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    schema_version: str = Field(alias="schemaVersion", min_length=1)
    correlation_id: str = Field(alias="correlationId", min_length=1)
    system_key: str = Field(alias="systemKey", pattern=r"^[a-z][a-z0-9-]*$")
    project_id: str
    domain_id: str
    knowledge_space: str
    file_name: str
    content: str


@app.get("/health")
def health() -> dict[str, str]:
    return {"service": "knowledge-agent", "status": "ok"}


@app.post("/v1/knowledge/ingest", response_model=SourceManifest)
def ingest(request: IngestRequest) -> SourceManifest:
    if not request.content.strip():
        raise HTTPException(status_code=400, detail="Document content cannot be empty")
    file_name = Path(request.file_name).name
    if not file_name.startswith(f"{request.system_key}_"):
        raise HTTPException(
            status_code=400,
            detail=f"Knowledge file must start with {request.system_key}_",
        )
    digest = sha256(request.content.encode("utf-8")).hexdigest()
    return SourceManifest(
        schema_version=request.schema_version,
        correlation_id=request.correlation_id,
        system_key=request.system_key,
        project_id=request.project_id,
        domain_id=request.domain_id,
        knowledge_space=request.knowledge_space,
        file_name=file_name,
        content_hash=f"sha256:{digest}",
    )
