"""
Outbound Linphone & LiveKit SIP Telephony Dispatcher.

This module provides CLI and programmatic methods to trigger outbound SIP calls
to a patient or user Linphone softphone / SIP URI (e.g., sip:user@sip.linphone.org)
and connect them to the Health Access Voice AI Agent ('Aarogya Mitra').
"""

import argparse
import asyncio
import logging
import os
from typing import Optional

from dotenv import load_dotenv
from livekit import api

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger("outbound-linphone")

load_dotenv(".env.local")


async def make_outbound_linphone_call(
    sip_target: str,
    room_name: Optional[str] = None,
    trunk_id: Optional[str] = None,
) -> dict:
    """Trigger an outbound SIP call to a Linphone client or SIP URI using LiveKit SIP API.

    Args:
        sip_target: Destination Linphone SIP URI or extension (e.g. sip:user@sip.linphone.org or +18005550199).
        room_name: Optional LiveKit room name. Generated automatically if not provided.
        trunk_id: LiveKit Outbound SIP Trunk ID. Defaults to LIVEKIT_SIP_TRUNK_ID env var.

    Returns:
        Dict with status, room_name, and sip_participant_id.
    """
    livekit_url = os.getenv("LIVEKIT_URL")
    api_key = os.getenv("LIVEKIT_API_KEY")
    api_secret = os.getenv("LIVEKIT_API_SECRET")
    sip_trunk_id = trunk_id or os.getenv("LIVEKIT_SIP_TRUNK_ID")

    if not livekit_url or not api_key or not api_secret:
        raise ValueError("LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET must be configured in .env.local")

    # Generate room name if not provided
    if not room_name:
        import uuid
        room_name = f"outbound-linphone-{uuid.uuid4().hex[:8]}"

    # Clean SIP URI to extract only the SIP user / phone number required by LiveKit API
    # e.g., 'sip:drabhishek12@sip.linphone.org' -> 'drabhishek12'
    clean_sip_user = sip_target.strip()
    if clean_sip_user.lower().startswith("sip:"):
        clean_sip_user = clean_sip_user[4:]
    elif clean_sip_user.lower().startswith("sips:"):
        clean_sip_user = clean_sip_user[5:]
    if "@" in clean_sip_user:
        clean_sip_user = clean_sip_user.split("@")[0]

    logger.info(f"Initiating outbound Linphone SIP call to user '{clean_sip_user}' (from '{sip_target}') in room '{room_name}'...")

    # Convert wss:// or ws:// to http:// or https:// for LiveKit Server API
    http_url = livekit_url.replace("wss://", "https://").replace("ws://", "http://")

    async with api.LiveKitAPI(url=http_url, api_key=api_key, api_secret=api_secret) as lkapi:
        # Check available outbound trunks if available
        effective_trunk_id = sip_trunk_id
        try:
            list_fnc = getattr(lkapi.sip, "list_outbound_trunk", lkapi.sip.list_sip_outbound_trunk)
            trunks_res = await list_fnc(api.ListSIPOutboundTrunkRequest())
            outbound_trunks = trunks_res.items if hasattr(trunks_res, "items") else []
            if outbound_trunks:
                trunk_ids = [t.sip_trunk_id for t in outbound_trunks]
                logger.info(f"Available LiveKit Outbound SIP Trunks: {trunk_ids}")
                if sip_trunk_id not in trunk_ids:
                    effective_trunk_id = trunk_ids[0]
                    logger.info(f"Using project outbound SIP trunk: {effective_trunk_id}")
        except Exception as trunk_err:
            logger.debug(f"Could not query outbound SIP trunk list: {trunk_err}")

        if not effective_trunk_id or effective_trunk_id.startswith("ST_YOUR"):
            logger.warning(
                "No valid LIVEKIT_SIP_TRUNK_ID configured in .env.local. "
                "Creating LiveKit Room for direct Linphone softphone SIP connection."
            )
            await lkapi.room.create_room(api.CreateRoomRequest(name=room_name))
            return {
                "status": "room_created_for_linphone",
                "room_name": room_name,
                "note": f"Room created. Connect Linphone to room '{room_name}'.",
            }

        # Dispatch Outbound SIP Participant via LiveKit SIP API
        request = api.CreateSIPParticipantRequest(
            sip_trunk_id=effective_trunk_id,
            sip_call_to=clean_sip_user,
            room_name=room_name,
            participant_identity=f"linphone-{clean_sip_user}",
            participant_name=f"Linphone User ({clean_sip_user})",
        )

        try:
            sip_participant = await lkapi.sip.create_sip_participant(request)
            pid = getattr(
                sip_participant,
                "participant_id",
                getattr(sip_participant, "sip_participant_id", getattr(sip_participant, "identity", "created")),
            )
            logger.info(f"[OUTBOUND] SIP participant created! Participant ID: {pid}")

            # Dispatch CareConnect Agent to the room
            agent_name = os.getenv("AGENT_NAME", "my-agent")
            try:
                dispatch_req = api.CreateAgentDispatchRequest(
                    agent_name=agent_name,
                    room=room_name,
                )
                dispatch = await lkapi.agent_dispatch.create_dispatch(dispatch_req)
                logger.info(f"[OUTBOUND] Agent dispatch created for '{agent_name}' in room '{room_name}' (Dispatch ID: {dispatch.id})")
            except Exception as dispatch_err:
                logger.info(f"[OUTBOUND] Agent dispatch notice: {dispatch_err}")

            return {
                "status": "linphone_call_initiated",
                "room_name": room_name,
                "sip_participant_id": pid,
                "sip_target": clean_sip_user,
            }
        except Exception as e:
            logger.error(f"SIP Call dispatch error for trunk '{effective_trunk_id}': {e}")
            # Ensure LiveKit room exists for direct SIP client connection
            await lkapi.room.create_room(api.CreateRoomRequest(name=room_name))
            return {
                "status": "room_created_sip_fallback",
                "room_name": room_name,
                "error": str(e),
                "note": (
                    f"Outbound SIP call attempted to '{clean_sip_user}'. "
                    f"Room '{room_name}' is created and ready for your Linphone softphone connection."
                ),
            }


def main():
    parser = argparse.ArgumentParser(description="Outbound Linphone SIP Call Launcher for Voice AI Agent")
    parser.add_argument(
        "--to",
        type=str,
        help="Target Linphone SIP URI (e.g. sip:user@sip.linphone.org) or extension number",
    )
    parser.add_argument("--room", type=str, help="LiveKit room name (optional)")
    parser.add_argument("--trunk-id", type=str, help="LiveKit SIP Outbound Trunk ID (optional)")

    args = parser.parse_args()
    target_sip = (
        args.to
        or os.getenv("LINPHONE_SIP_URI")
        or os.getenv("OUTBOUND_CALL_TARGET_SIP_URI")
        or "sip:drabhishek12@sip.linphone.org"
    )

    res = asyncio.run(
        make_outbound_linphone_call(
            sip_target=target_sip,
            room_name=args.room,
            trunk_id=args.trunk_id if hasattr(args, "trunk_id") else None,
        )
    )
    print(f"\n[Linphone Outbound Call Status]: {res}\n")


if __name__ == "__main__":
    main()
