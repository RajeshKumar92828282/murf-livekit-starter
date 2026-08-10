"""SQLite database operations for CareConnect persistent user memory."""

import json
import logging
import sqlite3
from datetime import datetime
from typing import Any, Dict, Optional

logger = logging.getLogger("health-access-agent")

DB_PATH = "health_memory.db"


def get_db_connection(db_path: str = DB_PATH) -> sqlite3.Connection:
    """Get a database connection with Row factory enabled."""
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn


def init_database(db_path: str = DB_PATH) -> None:
    """Initialize SQLite database and users table if they do not exist.
    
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
        conn.close()
        logger.info(f"Database initialized successfully at '{db_path}'.")
    except sqlite3.Error as e:
        logger.error(f"Failed to initialize SQLite database '{db_path}': {e}")


def get_user_memory(user_id: str, db_path: str = DB_PATH) -> Optional[Dict[str, Any]]:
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
    facts: Optional[Dict[str, Any]] = None,
    db_path: str = DB_PATH,
) -> Dict[str, Any]:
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
        merged_facts: Dict[str, Any] = {}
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
