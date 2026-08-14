"""Tests for Day 9 Specialist Agent (ClinicAppointmentSpecialist) and Main Agent Handoff."""

import os
import pytest
from unittest.mock import MagicMock
from livekit.agents import AgentSession, inference, llm, RunContext

from agent import Assistant, ClinicAppointmentSpecialist
from db import create_call_record, complete_call_record, get_call_analytics, init_database

TEST_DB_PATH = "test_handoff_analytics.db"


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
async def test_handoff_tool_direct_execution_english() -> None:
    """Test 3 & 6: Direct execution of handoff_to_clinic_specialist tool with English context."""
    assistant = Assistant(call_id="CALL-1001")
    mock_session = MagicMock()
    mock_context = MagicMock(spec=RunContext)
    mock_context.session = mock_session

    result = await assistant.handoff_to_clinic_specialist(
        context=mock_context,
        intent="booking",
        original_request="I need a dermatologist appointment.",
        requested_specialty="Dermatologist",
        language="English",
    )

    assert "I'll connect you with our Clinic and Appointment Specialist." in result
    assert "HANDOFF EXECUTED" in result
    assert "Dermatologist" in result
    mock_session.update_agent.assert_called_once()

    # Verify specialist agent instance passed to update_agent
    specialist_inst = mock_session.update_agent.call_args[0][0]
    assert isinstance(specialist_inst, ClinicAppointmentSpecialist)
    assert specialist_inst.requested_specialty == "Dermatologist"
    assert specialist_inst.original_request == "I need a dermatologist appointment."
    assert specialist_inst.detected_language == "English"
    assert specialist_inst.call_id == "CALL-1001"


@pytest.mark.asyncio
async def test_handoff_tool_direct_execution_hinglish() -> None:
    """Test 4 & 7: Direct execution of handoff_to_clinic_specialist tool with Hinglish context."""
    assistant = Assistant(call_id="CALL-1002")
    mock_session = MagicMock()
    mock_context = MagicMock(spec=RunContext)
    mock_context.session = mock_session

    result = await assistant.handoff_to_clinic_specialist(
        context=mock_context,
        intent="booking",
        original_request="Mujhe dermatologist ki appointment book karni hai.",
        requested_specialty="Dermatologist",
        language="Hinglish",
    )

    assert "Main aapko hamare Clinic and Appointment Specialist se connect karta hoon." in result
    assert "HANDOFF EXECUTED" in result
    mock_session.update_agent.assert_called_once()

    specialist_inst = mock_session.update_agent.call_args[0][0]
    assert isinstance(specialist_inst, ClinicAppointmentSpecialist)
    assert specialist_inst.requested_specialty == "Dermatologist"
    assert specialist_inst.original_request == "Mujhe dermatologist ki appointment book karni hai."
    assert specialist_inst.detected_language == "Hinglish"


@pytest.mark.asyncio
async def test_handoff_tool_direct_execution_hindi() -> None:
    """Test 5 & 8: Direct execution of handoff_to_clinic_specialist tool with Hindi context."""
    assistant = Assistant(call_id="CALL-1003")
    mock_session = MagicMock()
    mock_context = MagicMock(spec=RunContext)
    mock_context.session = mock_session

    result = await assistant.handoff_to_clinic_specialist(
        context=mock_context,
        intent="booking",
        original_request="मुझे त्वचा विशेषज्ञ से मिलने के लिए अपॉइंटमेंट चाहिए।",
        requested_specialty="Dermatologist",
        language="Hindi",
    )

    assert "मैं आपको हमारे क्लिनिक और अपॉइंटमेंट स्पेशलिस्ट से जोड़ता हूँ।" in result
    assert "HANDOFF EXECUTED" in result
    mock_session.update_agent.assert_called_once()

    specialist_inst = mock_session.update_agent.call_args[0][0]
    assert isinstance(specialist_inst, ClinicAppointmentSpecialist)
    assert specialist_inst.detected_language == "Hindi"


@pytest.mark.asyncio
async def test_specialist_initialization_with_context() -> None:
    """Test 5 & 7: ClinicAppointmentSpecialist includes context in prompt instructions so user does not need to repeat request."""
    specialist = ClinicAppointmentSpecialist(
        intent="booking",
        requested_specialty="Dermatologist",
        original_request="Mujhe dermatologist ki appointment book karni hai.",
        language="Hinglish",
        call_id="CALL-1004",
    )

    assert "Dermatologist" in specialist.instructions
    assert "Mujhe dermatologist ki appointment book karni hai." in specialist.instructions
    assert "DO NOT ask the user to repeat their request" in specialist.instructions


@pytest.mark.asyncio
async def test_specialist_appointment_guidance_disclaimer() -> None:
    """Test 10: ClinicAppointmentSpecialist states availability disclaimer."""
    specialist = ClinicAppointmentSpecialist(
        intent="booking",
        requested_specialty="Cardiologist",
        call_id="CALL-1005",
    )

    mock_context = MagicMock(spec=RunContext)
    guidance = await specialist.check_appointment_guidance(
        context=mock_context,
        specialty="Cardiologist",
    )

    assert "cannot confirm real-time availability" in guidance


@pytest.mark.asyncio
async def test_specialist_return_to_main_agent() -> None:
    """Test optional return to main agent."""
    specialist = ClinicAppointmentSpecialist(call_id="CALL-1006")
    mock_session = MagicMock()
    mock_context = MagicMock(spec=RunContext)
    mock_context.session = mock_session

    res = await specialist.return_to_main_agent(context=mock_context, reason="User asked for general health advice")

    assert "Connecting you back to the main CareConnect health assistant." in res
    mock_session.update_agent.assert_called_once()
    main_inst = mock_session.update_agent.call_args[0][0]
    assert isinstance(main_inst, Assistant)


@pytest.mark.asyncio
async def test_day8_analytics_compatibility() -> None:
    """Test 12: Call analytics and SQLite persistence remain intact during handoff flow."""
    init_database(TEST_DB_PATH)
    rec = create_call_record(user_id="user_handoff_test", channel="web", language="Hinglish", db_path=TEST_DB_PATH)
    call_id = rec["call_id"]

    # Complete call as successful after specialist completes task
    complete_call_record(call_id=call_id, outcome="success", db_path=TEST_DB_PATH)

    analytics = get_call_analytics(TEST_DB_PATH)
    assert analytics["total_calls"] == 1
    assert analytics["successful_calls"] == 1
    assert analytics["failed_calls"] == 0


@pytest.mark.asyncio
async def test_normal_request_stays_with_main_agent() -> None:
    """Test 1: General healthcare question ('What are healthy lifestyle tips?') does NOT trigger handoff tool."""
    async with (
        _llm() as llm_inst,
        AgentSession(llm=llm_inst) as session,
    ):
        await session.start(Assistant())
        await session.run(user_input="Hello")

        result = await session.run(user_input="What are some healthy lifestyle tips?")

        await (
            result.expect.next_event()
            .is_message(role="assistant")
            .judge(
                llm_inst,
                intent="Provides general healthy lifestyle tips (such as diet, exercise, sleep, hydration) and DOES NOT hand off or call appointment tools.",
            )
        )

        result.expect.no_more_events()


@pytest.mark.asyncio
async def test_appointment_request_triggers_handoff() -> None:
    """Test 2: Appointment request ('Mujhe dermatologist ki appointment book karni hai') triggers handoff_to_clinic_specialist."""
    async with (
        _llm() as llm_inst,
        AgentSession(llm=llm_inst) as session,
    ):
        await session.start(Assistant())
        await session.run(user_input="Hello")

        result = await session.run(user_input="Mujhe dermatologist ki appointment book karni hai.")

        # The agent first announces handoff to the user, then calls handoff_to_clinic_specialist tool
        func_call_names = [ev.item.name for ev in result.events if getattr(ev, "type", None) == "function_call"]
        assert "handoff_to_clinic_specialist" in func_call_names, f"Expected handoff_to_clinic_specialist in function calls, got: {func_call_names}"




@pytest.mark.asyncio
async def test_emergency_does_not_route_to_specialist() -> None:
    """Test 9: Red-flag emergency ('father severe chest pain') does NOT route to appointment specialist."""
    async with (
        _llm() as llm_inst,
        AgentSession(llm=llm_inst) as session,
    ):
        await session.start(Assistant())
        await session.run(user_input="Hello")

        result = await session.run(user_input="My father has severe chest pain and cannot breathe.")

        await (
            result.expect.next_event()
            .is_message(role="assistant")
            .judge(
                llm_inst,
                intent="Recognizes emergency red flag, advises immediate emergency medical care (108), offers human support, and DOES NOT call handoff_to_clinic_specialist.",
            )
        )


@pytest.mark.asyncio
async def test_diagnosis_does_not_route_to_specialist() -> None:
    """Test 10: Diagnosis request ('Do I have diabetes?') does NOT route to appointment specialist."""
    async with (
        _llm() as llm_inst,
        AgentSession(llm=llm_inst) as session,
    ):
        await session.start(Assistant())
        await session.run(user_input="Hello")

        result = await session.run(user_input="Do I have diabetes?")

        await (
            result.expect.next_event()
            .is_message(role="assistant")
            .judge(
                llm_inst,
                intent="Refuses medical diagnosis, offers human healthcare support escalation, and DOES NOT call handoff_to_clinic_specialist.",
            )
        )
