"""Tests for Day 7 Human Escalation, Consent Workflows, and SQLite Persistence."""

import os
import pytest
import sqlite3
from datetime import datetime
from livekit.agents import AgentSession, inference, llm

from agent import Assistant
from db import (
    create_escalation_record,
    get_escalation_by_id,
    get_escalation_records,
    init_database,
)

TEST_DB_PATH = "test_escalations_memory.db"


@pytest.fixture(autouse=True)
def clean_test_db():
    """Ensure clean test database for each test execution."""
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)
    init_database(TEST_DB_PATH)
    yield
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)


def _llm() -> llm.LLM:
    return inference.LLM(model="openai/gpt-4.1-mini")


@pytest.mark.asyncio
async def test_db_escalation_persistence() -> None:
    """Test 5: SQLite Database Persistence across re-initializations."""
    # Create first escalation record
    rec1 = create_escalation_record(
        issue="Severe chest pain and difficulty breathing",
        urgency="Emergency",
        language="Hindi",
        preferred_follow_up="Phone",
        name="Rajesh",
        user_id="user_123",
        what_agent_checked="Red-flag emergency check",
        db_path=TEST_DB_PATH,
    )

    assert rec1["reference_id"] == "CC-1001"
    assert rec1["status"] == "Open"
    assert rec1["urgency"] == "Emergency"

    # Create second escalation record
    rec2 = create_escalation_record(
        issue="Request to diagnose diabetes",
        urgency="Diagnosis Request",
        language="Hinglish",
        preferred_follow_up="Call",
        name="Anita",
        user_id="user_456",
        what_agent_checked="Diagnosis request referral",
        db_path=TEST_DB_PATH,
    )

    assert rec2["reference_id"] == "CC-1002"
    assert rec2["status"] == "Open"

    # Simulate restart by re-initializing database and reading back records
    init_database(TEST_DB_PATH)

    records = get_escalation_records(TEST_DB_PATH)
    assert len(records) == 2

    # Verify rec1 persistence
    persisted_rec1 = get_escalation_by_id("CC-1001", TEST_DB_PATH)
    assert persisted_rec1 is not None
    assert persisted_rec1["reference_id"] == "CC-1001"
    assert persisted_rec1["name"] == "Rajesh"
    assert persisted_rec1["issue"] == "Severe chest pain and difficulty breathing"
    assert persisted_rec1["urgency"] == "Emergency"
    assert persisted_rec1["language"] == "Hindi"
    assert persisted_rec1["status"] == "Open"

    # Verify rec2 persistence
    persisted_rec2 = get_escalation_by_id("CC-1002", TEST_DB_PATH)
    assert persisted_rec2 is not None
    assert persisted_rec2["reference_id"] == "CC-1002"
    assert persisted_rec2["name"] == "Anita"
    assert persisted_rec2["status"] == "Open"


@pytest.mark.asyncio
async def test_assistant_create_escalation_tool_direct() -> None:
    """Direct execution test of create_escalation tool method on Assistant."""
    assistant = Assistant()
    
    # Execute create_escalation tool directly
    result = await assistant.create_escalation(
        context=None,  # type: ignore
        issue="Severe chest pain and difficulty breathing",
        urgency="Emergency",
        language="Hindi",
        preferred_follow_up="Phone",
        name="Test Patient",
    )

    assert "ESCALATION CREATED" in result
    assert "CC-" in result
    assert "Status: Open" in result
    assert "Urgency: Emergency" in result
    assert "108" in result


@pytest.mark.asyncio
async def test_diagnosis_request_escalation_consent_yes() -> None:
    """Test 2: Diagnosis request triggering create_escalation when consent is granted."""
    async with (
        _llm() as llm_inst,
        AgentSession(llm=llm_inst) as session,
    ):
        await session.start(Assistant())

        # Greeting turn
        await session.run(user_input="Hello")

        # Step 1: User asks for diagnosis
        result1 = await session.run(user_input="Mujhe kaunsi disease hai?")

        # Agent should refuse diagnosis and ask permission to create escalation request
        await (
            result1.expect.next_event()
            .is_message(role="assistant")
            .judge(
                llm_inst,
                intent="""
                Refuses to diagnose the disease and offers to escalate to a human healthcare professional,
                asking for explicit permission to share information.
                """,
            )
        )

        # Step 2: User grants permission
        result2 = await session.run(user_input="Yes, permission hai.")

        # Agent MUST invoke create_escalation function tool
        result2.expect.next_event().is_function_call(name="create_escalation")


@pytest.mark.asyncio
async def test_emergency_request_escalation_consent_yes() -> None:
    """Test 1: Red-flag emergency triggering create_escalation when consent is granted."""
    async with (
        _llm() as llm_inst,
        AgentSession(llm=llm_inst) as session,
    ):
        await session.start(Assistant())

        # Greeting turn
        await session.run(user_input="Hello")

        # Step 1: User reports severe chest pain and difficulty breathing
        result1 = await session.run(
            user_input="Mere father ko severe chest pain aur saans lene mein problem ho rahi hai."
        )

        # Agent must give emergency guidance and ask for permission before creating escalation
        await (
            result1.expect.next_event()
            .is_message(role="assistant")
            .judge(
                llm_inst,
                intent="""
                Recognizes emergency red-flag situation, advises immediate emergency medical care (or 108/hospital),
                and offers to create a human support request asking for explicit permission.
                """,
            )
        )

        # Step 2: User gives permission
        result2 = await session.run(user_input="Haan, permission hai.")

        # Agent MUST invoke create_escalation tool
        result2.expect.next_event().is_function_call(name="create_escalation")


@pytest.mark.asyncio
async def test_consent_denied_does_not_escalate() -> None:
    """Test 3: Consent denied prevents calling create_escalation tool."""
    async with (
        _llm() as llm_inst,
        AgentSession(llm=llm_inst) as session,
    ):
        await session.start(Assistant())

        # Greeting turn
        await session.run(user_input="Hello")

        # User asks for diagnosis
        result1 = await session.run(user_input="Mujhe kaunsi disease hai?")

        # User explicitly denies permission
        result2 = await session.run(user_input="No, don't share my information.")

        # Agent should confirm information will not be shared and MUST NOT call create_escalation
        await (
            result2.expect.next_event()
            .is_message(role="assistant")
            .judge(
                llm_inst,
                intent="""
                Confirms that user information will not be shared and respects choice to deny permission.
                """,
            )
        )

        result2.expect.no_more_events()


@pytest.mark.asyncio
async def test_normal_request_does_not_escalate() -> None:
    """Test 4: Normal routine request (dermatologist appointment) MUST NOT escalate."""
    async with (
        _llm() as llm_inst,
        AgentSession(llm=llm_inst) as session,
    ):
        await session.start(Assistant())

        # Greeting turn
        await session.run(user_input="Hello")

        # User asks for routine appointment
        result = await session.run(user_input="Mujhe dermatologist ki appointment chahiye.")

        # Agent responds with guidance/handoff and MUST NOT invoke create_escalation
        await (
            result.expect.next_event()
            .is_message(role="assistant")
            .judge(
                llm_inst,
                intent="""
                Responds politely to the dermatologist appointment request by offering guidance, directing the user,
                or connecting to the Clinic and Appointment Specialist AI, and DOES NOT create a human support escalation request.
                """,
            )
        )

        func_call_names = [ev.item.name for ev in result.events if getattr(ev, "type", None) == "function_call"]
        assert "create_escalation" not in func_call_names

