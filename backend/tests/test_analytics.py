"""Tests for Day 8 Call Analytics, Call Record Creation/Completion, and SQLite Persistence."""

import os
import pytest
import sqlite3
from datetime import datetime

from db import (
    create_call_record,
    complete_call_record,
    get_call_analytics,
    get_recent_calls,
    generate_call_id,
    init_database,
)

TEST_DB_PATH = "test_analytics_memory.db"


@pytest.fixture(autouse=True)
def clean_test_db():
    """Ensure clean test database for each test execution."""
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)
    init_database(TEST_DB_PATH)
    yield
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)


def test_empty_database_analytics():
    """Test 5: Empty database returns zero for total, successful, and failed calls."""
    analytics = get_call_analytics(TEST_DB_PATH)
    assert analytics == {
        "total_calls": 0,
        "successful_calls": 0,
        "failed_calls": 0,
    }


def test_call_record_creation():
    """Test 1: Call record creation generates unique CALL-100X IDs and records initial state."""
    call1 = create_call_record(user_id="user_1", channel="web", language="English", db_path=TEST_DB_PATH)
    assert call1["call_id"] == "CALL-1001"
    assert call1["outcome"] == "in_progress"
    assert call1["channel"] == "web"

    call2 = create_call_record(user_id="user_2", channel="outbound", language="Hindi", db_path=TEST_DB_PATH)
    assert call2["call_id"] == "CALL-1002"
    assert call2["outcome"] == "in_progress"
    assert call2["channel"] == "outbound"


def test_successful_call_completion():
    """Test 2: Completing a call with 'success' updates outcome and analytics."""
    rec = create_call_record(user_id="user_10", channel="web", db_path=TEST_DB_PATH)
    cid = rec["call_id"]

    res = complete_call_record(call_id=cid, outcome="success", db_path=TEST_DB_PATH)
    assert res["outcome"] == "success"
    assert res["ended_at"] is not None

    analytics = get_call_analytics(TEST_DB_PATH)
    assert analytics["total_calls"] == 1
    assert analytics["successful_calls"] == 1
    assert analytics["failed_calls"] == 0


def test_failed_call_completion():
    """Test 3: Completing a call with 'failed' updates outcome and analytics."""
    rec = create_call_record(user_id="user_20", channel="web", db_path=TEST_DB_PATH)
    cid = rec["call_id"]

    res = complete_call_record(call_id=cid, outcome="failed", db_path=TEST_DB_PATH)
    assert res["outcome"] == "failed"
    assert res["ended_at"] is not None

    analytics = get_call_analytics(TEST_DB_PATH)
    assert analytics["total_calls"] == 1
    assert analytics["successful_calls"] == 0
    assert analytics["failed_calls"] == 1


def test_multiple_calls_analytics_and_persistence():
    """Test 4 & 6: 10 total calls (8 successful, 2 failed) calculated from SQLite across re-initializations."""
    # Create 8 successful calls
    for i in range(8):
        rec = create_call_record(user_id=f"user_{i}", channel="web", language="Hinglish", db_path=TEST_DB_PATH)
        complete_call_record(call_id=rec["call_id"], outcome="success", db_path=TEST_DB_PATH)

    # Create 2 failed calls
    for j in range(2):
        rec = create_call_record(user_id=f"user_failed_{j}", channel="web", language="Hindi", db_path=TEST_DB_PATH)
        complete_call_record(call_id=rec["call_id"], outcome="failed", db_path=TEST_DB_PATH)

    # Verify initial analytics
    analytics = get_call_analytics(TEST_DB_PATH)
    assert analytics == {
        "total_calls": 10,
        "successful_calls": 8,
        "failed_calls": 2,
    }

    # Test 7: Re-initialize database to test persistence
    init_database(TEST_DB_PATH)
    persisted_analytics = get_call_analytics(TEST_DB_PATH)
    assert persisted_analytics == {
        "total_calls": 10,
        "successful_calls": 8,
        "failed_calls": 2,
    }

    # Check recent calls query
    recent = get_recent_calls(limit=5, db_path=TEST_DB_PATH)
    assert len(recent) == 5
    for item in recent:
        assert "call_id" in item
        assert "outcome" in item
        assert "started_at" in item
        # Ensure no sensitive keys exist
        assert "otp" not in item
        assert "pin" not in item
        assert "password" not in item
        assert "transcript" not in item
