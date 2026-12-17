"""FastAPI application entrypoint for EllipGuard."""

from __future__ import annotations

from pathlib import Path
from typing import Literal

from fastapi import FastAPI, File, Form, HTTPException, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.crypto.attacks import run_attack
from app.crypto.benchmark import export_benchmark_csv, export_benchmark_png, run_benchmark
from app.crypto.ecc_core import EDU_CURVE_97, enumerate_curve_points, scalar_mul
from app.crypto.protocol import (
    MAX_FILE_BYTES,
    EllipGuardSessionManager,
    HandshakeError,
    SessionNotEstablishedError,
)
from app.server.ws_manager import NetworkWSManager

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(
    title="EllipGuard — ECC E2EE & Security Lab",
    description="Authenticated ECDHE, ECDSA, AES-256-GCM, Live ECC Inspector, Attack Lab, and Benchmark Suite.",
    version="1.0.0",
)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

session_mgr = EllipGuardSessionManager()
ws_manager = NetworkWSManager()
_cached_benchmark: dict | None = None


class IdentityGenerateRequest(BaseModel):
    engine: Literal["from_scratch", "stdlib"] = "from_scratch"


class HandshakeRequest(BaseModel):
    engine: Literal["from_scratch", "stdlib"] | None = None
    mallory_mitm: bool = False
    require_ecdsa_auth: bool = True


class ChatSendRequest(BaseModel):
    sender_id: Literal["alice", "bob"] = "alice"
    message: str = Field(default="", max_length=8192)
    tamper_ciphertext: bool = False
    replay_previous: bool = False


class InspectorTraceRequest(BaseModel):
    scalar_k: int = Field(default=23, ge=1, le=100)


class AttackRunRequest(BaseModel):
    attack_id: Literal[
        "mitm",
        "tamper",
        "replay",
        "invalid_point",
        "nonce_reuse",
        "bsgs_ecdlp",
        "all",
    ] = "all"


class BenchmarkRunRequest(BaseModel):
    iterations: int = Field(default=12, ge=3, le=50)


@app.get("/")
async def serve_index() -> FileResponse:
    return FileResponse(str(STATIC_DIR / "index.html"))


@app.get("/api/state")
async def get_state() -> dict:
    return session_mgr.get_state()


@app.post("/api/identity/generate")
async def generate_identities(req: IdentityGenerateRequest) -> dict:
    state = session_mgr.generate_identities(engine=req.engine)
    await ws_manager.broadcast("identity_update", state)
    return state


@app.post("/api/handshake/run")
async def run_handshake(req: HandshakeRequest) -> dict:
    try:
        result = session_mgr.run_handshake(
            engine=req.engine,
            mallory_mitm=req.mallory_mitm,
            require_ecdsa_auth=req.require_ecdsa_auth,
        )
        await ws_manager.broadcast("handshake", result)
        return result
    except HandshakeError as exc:
        payload = {
            "status": "blocked",
            "blocked": True,
            "error": str(exc),
            "state": session_mgr.get_state(),
        }
        await ws_manager.broadcast("security_alert", payload)
        return payload


@app.post("/api/chat/send")
async def send_chat(req: ChatSendRequest) -> dict:
    if not req.replay_previous and not req.message.strip():
        raise HTTPException(status_code=400, detail="Pesan chat tidak boleh kosong.")
    try:
        result = session_mgr.send_chat(
            sender_id=req.sender_id,
            message=req.message,
            tamper_ciphertext=req.tamper_ciphertext,
            replay_previous=req.replay_previous,
        )
    except SessionNotEstablishedError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    await ws_manager.broadcast("wire_packet", result)
    return result


@app.post("/api/file/send")
async def send_file(
    sender_id: Literal["alice", "bob"] = Form("alice"),
    tamper_ciphertext: bool = Form(False),
    file: UploadFile = File(...),
) -> dict:
    content = await file.read()
    if len(content) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="Ukuran file melebihi batas 10 MB.")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="File kosong tidak dapat dikirim.")

    try:
        result = session_mgr.send_file(
            sender_id=sender_id,
            filename=file.filename or "attachment.bin",
            content_bytes=content,
            content_type=file.content_type or "application/octet-stream",
            tamper_ciphertext=tamper_ciphertext,
        )
    except SessionNotEstablishedError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    await ws_manager.broadcast("wire_packet", result)
    return result


@app.get("/api/file/download/{file_id}")
async def download_file(file_id: str) -> Response:
    item = session_mgr.stored_files.get(file_id)
    if item is None:
        raise HTTPException(status_code=404, detail="File tidak ditemukan atau belum terverifikasi.")
    return Response(
        content=item["data"],
        media_type=item["content_type"],
        headers={"Content-Disposition": f'attachment; filename="{item["filename"]}"'},
    )


@app.post("/api/inspector/trace")
async def inspector_trace(req: InspectorTraceRequest) -> dict:
    pt, steps = scalar_mul(req.scalar_k, EDU_CURVE_97.G, trace=True)
    return {
        "curve": {
            "name": EDU_CURVE_97.name,
            "p": EDU_CURVE_97.p,
            "a": EDU_CURVE_97.a,
            "b": EDU_CURVE_97.b,
            "n": EDU_CURVE_97.n,
            "G": {"x": EDU_CURVE_97.gx, "y": EDU_CURVE_97.gy},
        },
        "scalar_k": req.scalar_k,
        "scalar_binary": bin(req.scalar_k)[2:],
        "result_point": pt.to_dict(use_hex=False),
        "all_affine_points": enumerate_curve_points(EDU_CURVE_97),
        "steps": steps,
    }


@app.post("/api/attacks/run")
async def api_run_attack(req: AttackRunRequest) -> dict:
    return run_attack(req.attack_id)


@app.post("/api/benchmark/run")
async def api_run_benchmark(req: BenchmarkRunRequest) -> dict:
    global _cached_benchmark
    _cached_benchmark = run_benchmark(iterations=req.iterations)
    return _cached_benchmark


@app.get("/api/benchmark/export/csv")
async def api_export_csv() -> Response:
    global _cached_benchmark
    if _cached_benchmark is None:
        _cached_benchmark = run_benchmark(iterations=10)
    csv_text = export_benchmark_csv(_cached_benchmark)
    return Response(
        content=csv_text,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="ellipguard_benchmark.csv"'},
    )


@app.get("/api/benchmark/export/png")
async def api_export_png() -> Response:
    global _cached_benchmark
    if _cached_benchmark is None:
        _cached_benchmark = run_benchmark(iterations=10)
    png_bytes = export_benchmark_png(_cached_benchmark)
    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={"Content-Disposition": 'attachment; filename="ellipguard_benchmark_its2026.png"'},
    )


@app.websocket("/ws/network")
async def ws_network(websocket: WebSocket) -> None:
    await ws_manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
