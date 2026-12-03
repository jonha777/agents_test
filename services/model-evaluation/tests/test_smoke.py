from pathlib import Path


def test_evaluation_contract_is_present() -> None:
    assert (Path(__file__).parents[1] / "README.md").exists()
