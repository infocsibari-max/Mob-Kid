"""Physical GPIO push-button skip controller for Spotify Soloist."""

import asyncio
import json
import signal
import sys
import websockets
from gpiozero import Button

GPIO_PIN = 17
LONG_PRESS_SECONDS = 0.6
DEBOUNCE_SECONDS = 0.05
WS_URL = "ws://127.0.0.1:9090"
RECONNECT_DELAY_SECONDS = 3


def format_track_changed(message: dict) -> str:
    """Build a readable single-line summary for a track_changed event."""
    track = message.get("track") if isinstance(message.get("track"), dict) else message
    title = track.get("name") or track.get("title") or "Unknown track"
    artists_raw = track.get("artists")
    if isinstance(artists_raw, list):
        artists = ", ".join(
            a.get("name", "") if isinstance(a, dict) else str(a) for a in artists_raw
        ).strip(", ")
    elif isinstance(track.get("artist"), str):
        artists = track["artist"]
    else:
        artists = ""
    return f"Now playing: {title} — {artists}" if artists else f"Now playing: {title}"


async def receive_messages(ws) -> None:
    """Print track_changed events and log errors from Soloist."""
    async for raw in ws:
        try:
            message = json.loads(raw)
        except json.JSONDecodeError:
            print(f"Ignoring non-JSON message: {raw}", flush=True)
            continue

        msg_type = message.get("type")
        if msg_type == "track_changed":
            print(format_track_changed(message), flush=True)
        elif msg_type == "error":
            detail = message.get("message") or message.get("error") or message
            print(f"Soloist error: {detail}", file=sys.stderr, flush=True)
        elif msg_type == "command_result":
            # command_result only confirms the command was dispatched, not playback outcome.
            if message.get("ok") is False or message.get("success") is False:
                print(f"Command dispatch failed: {message}", file=sys.stderr, flush=True)


async def send_commands(ws, queue: asyncio.Queue) -> None:
    """Forward queued button commands to Soloist as JSON text frames."""
    while True:
        command = await queue.get()
        payload = json.dumps({"type": "command", "command": command})
        await ws.send(payload)
        print(f"Sent command: {command}", flush=True)


async def run() -> None:
    loop = asyncio.get_running_loop()
    command_queue: asyncio.Queue[str] = asyncio.Queue()
    stop_event = asyncio.Event()
    long_press_fired = False

    def queue_command(command: str) -> None:
        loop.call_soon_threadsafe(command_queue.put_nowait, command)

    def on_pressed() -> None:
        nonlocal long_press_fired
        long_press_fired = False

    def on_held() -> None:
        nonlocal long_press_fired
        long_press_fired = True
        queue_command("skip_prev")

    def on_released() -> None:
        if not long_press_fired:
            queue_command("skip_next")

    button = Button(
        GPIO_PIN,
        pull_up=True,
        bounce_time=DEBOUNCE_SECONDS,
        hold_time=LONG_PRESS_SECONDS,
    )
    button.when_pressed = on_pressed
    button.when_held = on_held
    button.when_released = on_released

    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, stop_event.set)
        except NotImplementedError:
            pass

    print(
        f"Listening on GPIO{GPIO_PIN} (short press = skip_next, "
        f"hold >= {LONG_PRESS_SECONDS}s = skip_prev). Connecting to {WS_URL}...",
        flush=True,
    )

    try:
        while not stop_event.is_set():
            try:
                async with websockets.connect(WS_URL) as ws:
                    print(f"Connected to Spotify Soloist at {WS_URL}", flush=True)
                    recv_task = asyncio.create_task(receive_messages(ws))
                    send_task = asyncio.create_task(send_commands(ws, command_queue))
                    stop_task = asyncio.create_task(stop_event.wait())
                    done, pending = await asyncio.wait(
                        {recv_task, send_task, stop_task},
                        return_when=asyncio.FIRST_COMPLETED,
                    )
                    for task in pending:
                        task.cancel()
                    for task in done:
                        if task is not stop_task and task.exception():
                            raise task.exception()
            except (OSError, websockets.WebSocketException) as exc:
                if stop_event.is_set():
                    break
                print(
                    f"Connection lost or unavailable ({exc}). "
                    f"Retrying in {RECONNECT_DELAY_SECONDS}s...",
                    file=sys.stderr,
                    flush=True,
                )
                try:
                    await asyncio.wait_for(stop_event.wait(), timeout=RECONNECT_DELAY_SECONDS)
                except asyncio.TimeoutError:
                    pass
    finally:
        button.close()
        print("Desk Skip Button stopped.", flush=True)


if __name__ == "__main__":
    asyncio.run(run())
