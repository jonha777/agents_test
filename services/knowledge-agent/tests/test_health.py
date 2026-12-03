import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1]))

from app.main import IngestRequest, SourceManifest, ingest
from fastapi import HTTPException


def test_ingest_returns_deterministic_manifest() -> None:
    manifest = ingest(IngestRequest(
        schema_version="1.0",
        correlation_id="corr-1",
        system_key="hyy",
        project_id="demo",
        domain_id="operations",
        knowledge_space="operations",
        file_name="nested/hyy_rules.md",
        content="status: pending",
    ))
    assert isinstance(manifest, SourceManifest)
    assert manifest.correlation_id == "corr-1"
    assert manifest.model_dump(by_alias=True)["schemaVersion"] == "1.0"
    assert manifest.file_name == "hyy_rules.md"
    assert manifest.content_hash.startswith("sha256:")


def test_ingest_rejects_a_file_without_system_prefix() -> None:
    try:
        ingest(
            IngestRequest(
                schema_version="1.0",
                correlation_id="corr-2",
                system_key="fz",
                project_id="demo",
                domain_id="share",
                knowledge_space="fz",
                file_name="hyy_rules.md",
                content="status: pending",
            )
        )
    except HTTPException as error:
        assert error.status_code == 400
        assert "fz_" in str(error.detail)
    else:
        raise AssertionError("Expected a system-prefixed file name to be required")
