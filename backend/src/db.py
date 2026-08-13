"""SQLite database operations for CareConnect persistent user memory."""

import json
import logging
import sqlite3
from datetime import datetime
from typing import Any, Optional

logger = logging.getLogger("health-access-agent")

DB_PATH = "health_memory.db"


def get_db_connection(db_path: str = DB_PATH) -> sqlite3.Connection:
    """Get a database connection with Row factory enabled."""
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn


def init_database(db_path: str = DB_PATH) -> None:
    """Initialize SQLite database and users/escalations tables if they do not exist.

    Data persists across agent restarts. Existing data is preserved.
    """
    try:
        conn = get_db_connection(db_path)
        with conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    user_id TEXT PRIMARY KEY,
                    name TEXT,
                    language_preference TEXT,
                    facts TEXT,
                    last_interaction TEXT
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS escalations (
                    reference_id TEXT PRIMARY KEY,
                    user_id TEXT,
                    name TEXT,
                    issue TEXT,
                    what_agent_checked TEXT,
                    urgency TEXT,
                    language TEXT,
                    preferred_follow_up TEXT,
                    status TEXT DEFAULT 'Open',
                    created_at TEXT
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS calls (
                    call_id TEXT PRIMARY KEY,
                    user_id TEXT,
                    channel TEXT,
                    language TEXT,
                    outcome TEXT,
                    started_at TEXT,
                    ended_at TEXT
                )
                """
            )
        conn.close()
        logger.info(f"Database initialized successfully at '{db_path}'.")
    except sqlite3.Error as e:
        logger.error(f"Failed to initialize SQLite database '{db_path}': {e}")


def generate_escalation_ref_id(db_path: str = DB_PATH) -> str:
    """Generate a unique reference ID in format CC-1001, CC-1002, etc."""
    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT reference_id FROM escalations WHERE reference_id LIKE 'CC-%'")
        rows = cursor.fetchall()
        conn.close()

        max_num = 1000
        for row in rows:
            ref = row["reference_id"]
            if ref and ref.startswith("CC-"):
                try:
                    num = int(ref.split("-")[1])
                    if num > max_num:
                        max_num = num
                except ValueError:
                    pass
        return f"CC-{max_num + 1}"
    except sqlite3.Error as e:
        logger.error(f"Error generating escalation reference ID: {e}")
        import uuid
        return f"CC-{uuid.uuid4().hex[:4].upper()}"


def create_escalation_record(
    issue: str,
    urgency: str,
    language: str,
    preferred_follow_up: str,
    name: Optional[str] = None,
    user_id: Optional[str] = None,
    what_agent_checked: Optional[str] = None,
    db_path: str = DB_PATH,
) -> dict[str, Any]:
    """Create and persist a new human support escalation request in SQLite.

    Returns dictionary containing reference_id and saved fields.
    """
    init_database(db_path)
    ref_id = generate_escalation_ref_id(db_path)
    created_at = datetime.now().isoformat()
    status = "Open"
    final_user_id = user_id or "anonymous"
    final_name = name or "Patient"
    agent_checked_summary = what_agent_checked or "Red-flag emergency / diagnosis referral check"

    try:
        conn = get_db_connection(db_path)
        with conn:
            conn.execute(
                """
                INSERT INTO escalations (
                    reference_id, user_id, name, issue, what_agent_checked,
                    urgency, language, preferred_follow_up, status, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    ref_id,
                    final_user_id,
                    final_name,
                    issue,
                    agent_checked_summary,
                    urgency,
                    language,
                    preferred_follow_up,
                    status,
                    created_at,
                ),
            )
        conn.close()
        logger.info(f"Escalation request created with reference_id '{ref_id}'.")
        return {
            "reference_id": ref_id,
            "user_id": final_user_id,
            "name": final_name,
            "issue": issue,
            "what_agent_checked": agent_checked_summary,
            "urgency": urgency,
            "language": language,
            "preferred_follow_up": preferred_follow_up,
            "status": status,
            "created_at": created_at,
        }
    except sqlite3.Error as e:
        logger.error(f"Error creating escalation record: {e}")
        return {
            "reference_id": ref_id,
            "user_id": final_user_id,
            "name": final_name,
            "issue": issue,
            "what_agent_checked": agent_checked_summary,
            "urgency": urgency,
            "language": language,
            "preferred_follow_up": preferred_follow_up,
            "status": status,
            "created_at": created_at,
            "error": str(e),
        }


def get_escalation_records(db_path: str = DB_PATH) -> list[dict[str, Any]]:
    """Retrieve all recorded human support escalation requests from SQLite."""
    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT reference_id, user_id, name, issue, what_agent_checked,
                   urgency, language, preferred_follow_up, status, created_at
            FROM escalations
            ORDER BY created_at DESC
            """
        )
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]
    except sqlite3.Error as e:
        logger.error(f"Error fetching escalation records: {e}")
        return []


def get_escalation_by_id(reference_id: str, db_path: str = DB_PATH) -> Optional[dict[str, Any]]:
    """Retrieve a single escalation record by reference_id."""
    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT reference_id, user_id, name, issue, what_agent_checked,
                   urgency, language, preferred_follow_up, status, created_at
            FROM escalations
            WHERE reference_id = ?
            """,
            (reference_id,),
        )
        row = cursor.fetchone()
        conn.close()
        if row:
            return dict(row)
        return None
    except sqlite3.Error as e:
        logger.error(f"Error fetching escalation for reference_id '{reference_id}': {e}")
        return None



def get_user_memory(user_id: str, db_path: str = DB_PATH) -> Optional[dict[str, Any]]:
    """Search SQLite database for user memory by user_id.

    Returns a dictionary containing user_id, name, language_preference, facts (as dict),
    and last_interaction if found; returns None if user is new / not found.
    """
    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT user_id, name, language_preference, facts, last_interaction
            FROM users
            WHERE user_id = ?
            """,
            (user_id,),
        )
        row = cursor.fetchone()
        conn.close()

        if row:
            facts_raw = row["facts"]
            facts_dict = {}
            if facts_raw:
                try:
                    facts_dict = json.loads(facts_raw)
                except Exception as parse_err:
                    logger.warning(f"Failed to parse JSON facts for user_id '{user_id}': {parse_err}")
                    facts_dict = {}

            return {
                "user_id": row["user_id"],
                "name": row["name"],
                "language_preference": row["language_preference"],
                "facts": facts_dict,
                "last_interaction": row["last_interaction"],
            }
        return None
    except sqlite3.Error as e:
        logger.error(f"Error reading memory for user_id '{user_id}' from SQLite: {e}")
        return None


def save_user_memory(
    user_id: str,
    name: Optional[str] = None,
    language_preference: Optional[str] = None,
    facts: Optional[dict[str, Any]] = None,
    db_path: str = DB_PATH,
) -> dict[str, Any]:
    """Save a new user or update an existing user record in SQLite.

    Preserves existing user details (name, language, facts) unless replaced by new values.
    Updates last_interaction to current ISO timestamp.
    """
    try:
        existing = get_user_memory(user_id, db_path=db_path)

        # Retain existing values if new values are not specified
        final_name = name if name is not None else (existing["name"] if existing else None)
        final_lang = (
            language_preference
            if language_preference is not None
            else (existing["language_preference"] if existing else None)
        )

        # Merge facts dictionary
        merged_facts: dict[str, Any] = {}
        if existing and existing.get("facts"):
            merged_facts.update(existing["facts"])
        if facts and isinstance(facts, dict):
            merged_facts.update(facts)

        last_interaction = datetime.now().isoformat()
        facts_json = json.dumps(merged_facts)

        conn = get_db_connection(db_path)
        with conn:
            conn.execute(
                """
                INSERT INTO users (user_id, name, language_preference, facts, last_interaction)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(user_id) DO UPDATE SET
                    name = excluded.name,
                    language_preference = excluded.language_preference,
                    facts = excluded.facts,
                    last_interaction = excluded.last_interaction
                """,
                (user_id, final_name, final_lang, facts_json, last_interaction),
            )
        conn.close()
        logger.info(f"Successfully saved user memory for user_id '{user_id}'.")

        return {
            "user_id": user_id,
            "name": final_name,
            "language_preference": final_lang,
            "facts": merged_facts,
            "last_interaction": last_interaction,
        }
    except sqlite3.Error as e:
        logger.error(f"Error saving user memory for user_id '{user_id}': {e}")
        return {
            "user_id": user_id,
            "name": name,
            "language_preference": language_preference,
            "facts": facts or {},
            "last_interaction": datetime.now().isoformat(),
            "error": str(e),
        }


def generate_call_id(db_path: str = DB_PATH) -> str:
    """Generate a unique call ID in format CALL-1001, CALL-1002, etc."""
    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT call_id FROM calls WHERE call_id LIKE 'CALL-%'")
        rows = cursor.fetchall()
        conn.close()

        max_num = 1000
        for row in rows:
            cid = row["call_id"]
            if cid and cid.startswith("CALL-"):
                try:
                    num = int(cid.split("-")[1])
                    if num > max_num:
                        max_num = num
                except ValueError:
                    pass
        return f"CALL-{max_num + 1}"
    except sqlite3.Error as e:
        logger.error(f"Error generating call ID: {e}")
        import uuid
        return f"CALL-{uuid.uuid4().hex[:4].upper()}"


def create_call_record(
    call_id: Optional[str] = None,
    user_id: Optional[str] = None,
    channel: str = "web",
    language: Optional[str] = None,
    started_at: Optional[str] = None,
    db_path: str = DB_PATH,
) -> dict[str, Any]:
    """Create and persist a new call record in SQLite."""
    init_database(db_path)
    final_call_id = call_id or generate_call_id(db_path)
    final_started_at = started_at or datetime.now().isoformat()
    final_user_id = user_id or "anonymous"

    try:
        conn = get_db_connection(db_path)
        with conn:
            conn.execute(
                """
                INSERT INTO calls (call_id, user_id, channel, language, outcome, started_at, ended_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (final_call_id, final_user_id, channel, language, "in_progress", final_started_at, None),
            )
        conn.close()
        logger.info(f"Call record created: call_id='{final_call_id}', channel='{channel}'.")
        return {
            "call_id": final_call_id,
            "user_id": final_user_id,
            "channel": channel,
            "language": language,
            "outcome": "in_progress",
            "started_at": final_started_at,
            "ended_at": None,
        }
    except sqlite3.Error as e:
        logger.error(f"Error creating call record '{final_call_id}': {e}")
        return {
            "call_id": final_call_id,
            "user_id": final_user_id,
            "channel": channel,
            "language": language,
            "outcome": "in_progress",
            "started_at": final_started_at,
            "ended_at": None,
            "error": str(e),
        }


def complete_call_record(
    call_id: str,
    outcome: str,
    ended_at: Optional[str] = None,
    language: Optional[str] = None,
    user_id: Optional[str] = None,
    db_path: str = DB_PATH,
) -> dict[str, Any]:
    """Complete an existing call record with outcome ('success' or 'failed') and ended_at timestamp."""
    init_database(db_path)
    final_ended_at = ended_at or datetime.now().isoformat()
    valid_outcome = "success" if outcome.lower() in ["success", "successful"] else "failed"

    try:
        conn = get_db_connection(db_path)
        with conn:
            if language and user_id:
                conn.execute(
                    """
                    UPDATE calls
                    SET outcome = ?, ended_at = ?, language = ?, user_id = ?
                    WHERE call_id = ?
                    """,
                    (valid_outcome, final_ended_at, language, user_id, call_id),
                )
            elif language:
                conn.execute(
                    """
                    UPDATE calls
                    SET outcome = ?, ended_at = ?, language = ?
                    WHERE call_id = ?
                    """,
                    (valid_outcome, final_ended_at, language, call_id),
                )
            else:
                conn.execute(
                    """
                    UPDATE calls
                    SET outcome = ?, ended_at = ?
                    WHERE call_id = ?
                    """,
                    (valid_outcome, final_ended_at, call_id),
                )
        conn.close()
        logger.info(f"Call record '{call_id}' completed with outcome '{valid_outcome}'.")
        return {
            "call_id": call_id,
            "outcome": valid_outcome,
            "ended_at": final_ended_at,
        }
    except sqlite3.Error as e:
        logger.error(f"Error completing call record '{call_id}': {e}")
        return {
            "call_id": call_id,
            "outcome": valid_outcome,
            "ended_at": final_ended_at,
            "error": str(e),
        }


def get_call_analytics(db_path: str = DB_PATH) -> dict[str, int]:
    """Calculate and return call analytics from SQLite: total_calls, successful_calls, failed_calls."""
    init_database(db_path)
    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()

        cursor.execute("SELECT COUNT(*) FROM calls")
        total_calls = cursor.fetchone()[0] or 0

        cursor.execute("SELECT COUNT(*) FROM calls WHERE outcome = 'success'")
        successful_calls = cursor.fetchone()[0] or 0

        cursor.execute("SELECT COUNT(*) FROM calls WHERE outcome = 'failed'")
        failed_calls = cursor.fetchone()[0] or 0

        conn.close()
        return {
            "total_calls": total_calls,
            "successful_calls": successful_calls,
            "failed_calls": failed_calls,
        }
    except sqlite3.Error as e:
        logger.error(f"Error getting call analytics from SQLite: {e}")
        return {
            "total_calls": 0,
            "successful_calls": 0,
            "failed_calls": 0,
        }


def get_recent_calls(limit: int = 10, db_path: str = DB_PATH) -> list[dict[str, Any]]:
    """Retrieve recent call records from SQLite with safe metadata only (no transcripts, credentials, or PII)."""
    init_database(db_path)
    try:
        conn = get_db_connection(db_path)
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT call_id, user_id, channel, language, outcome, started_at, ended_at
            FROM calls
            ORDER BY started_at DESC
            LIMIT ?
            """,
            (limit,),
        )
        rows = cursor.fetchall()
        conn.close()
        return [dict(row) for row in rows]
    except sqlite3.Error as e:
        logger.error(f"Error fetching recent calls from SQLite: {e}")
        return []

