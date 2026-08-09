"""Test suite for CareConnect Day 4 persistent user memory using SQLite."""

import os
import sqlite3
import pytest
import sys
from pathlib import Path

# Ensure src is in python path
src_dir = Path(__file__).resolve().parent.parent / "src"
sys.path.insert(0, str(src_dir))

from db import init_database, get_user_memory, save_user_memory
from agent import Assistant, resolve_user_id


@pytest.fixture
def test_db(tmp_path):
    """Fixture providing a temporary SQLite database path."""
    db_file = tmp_path / "test_health_memory.db"
    db_path_str = str(db_file)
    init_database(db_path=db_path_str)
    return db_path_str


def test_init_database_creates_schema(test_db):
    """Test that init_database creates the users table with correct schema."""
    conn = sqlite3.connect(test_db)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
    table_exists = cursor.fetchone()
    assert table_exists is not None

    cursor.execute("PRAGMA table_info(users)")
    columns = {col[1]: col[2] for col in cursor.fetchall()}
    assert "user_id" in columns
    assert "name" in columns
    assert "language_preference" in columns
    assert "facts" in columns
    assert "last_interaction" in columns
    conn.close()


def test_save_and_lookup_user_memory(test_db):
    """Test saving a new user memory record and reading it back."""
    user_id = "test_user_ramesh"
    name = "Ramesh"
    lang = "English"
    facts = {"age_band": "30-40", "last_triage_outcome": "routine"}

    # Save user memory
    saved = save_user_memory(
        user_id=user_id,
        name=name,
        language_preference=lang,
        facts=facts,
        db_path=test_db,
    )

    assert saved["user_id"] == user_id
    assert saved["name"] == name
    assert saved["language_preference"] == lang
    assert saved["facts"] == facts
    assert "last_interaction" in saved
    assert saved["last_interaction"] is not None

    # Retrieve user memory
    retrieved = get_user_memory(user_id=user_id, db_path=test_db)
    assert retrieved is not None
    assert retrieved["name"] == "Ramesh"
    assert retrieved["language_preference"] == "English"
    assert retrieved["facts"]["age_band"] == "30-40"
    assert retrieved["facts"]["last_triage_outcome"] == "routine"


def test_persistence_across_restart(test_db):
    """Test requirement 15: Prove that data survives completely when agent/process restarts.
    
    1st Call: Save name 'Ramesh' for caller.
    Simulate full process restart (re-initialize connection to same database file).
    2nd Call: Retrieve memory for same user identity and verify name 'Ramesh' is present.
    """
    user_id = "caller_ramesh_id"

    # --- Call 1: Agent saves user memory ---
    save_user_memory(
        user_id=user_id,
        name="Ramesh",
        language_preference="English",
        facts={"age_band": "20-30"},
        db_path=test_db,
    )

    # --- SIMULATE PROCESS RESTART ---
    # Database connection is re-opened fresh from disk (simulating agent restart)
    init_database(db_path=test_db)

    # --- Call 2: Agent looks up memory ---
    memory = get_user_memory(user_id=user_id, db_path=test_db)

    assert memory is not None
    assert memory["user_id"] == user_id
    assert memory["name"] == "Ramesh"
    assert memory["facts"]["age_band"] == "20-30"


def test_lookup_new_user_returns_none(test_db):
    """Test lookup returns None for non-existent new user."""
    memory = get_user_memory(user_id="non_existent_user", db_path=test_db)
    assert memory is None


def test_preserve_existing_facts_on_update(test_db):
    """Test that updating partial user info preserves pre-existing facts."""
    user_id = "test_user_merge"

    # Initial save
    save_user_memory(
        user_id=user_id,
        name="Ramesh",
        facts={"age_band": "20-30"},
        db_path=test_db,
    )

    # Subsequent update with new triage outcome
    updated = save_user_memory(
        user_id=user_id,
        facts={"last_triage_outcome": "routine"},
        db_path=test_db,
    )

    assert updated["name"] == "Ramesh"
    assert updated["facts"]["age_band"] == "20-30"
    assert updated["facts"]["last_triage_outcome"] == "routine"


def test_resolve_user_id_fallback():
    """Test resolve_user_id helper function."""
    assert resolve_user_id(user_id="explicit_id") == "explicit_id"
    assert resolve_user_id(user_id=None) == "demo_user_1"
