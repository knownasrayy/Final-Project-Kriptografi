"""Security, attack resistance, and FastAPI integration tests (SEC-03 through SEC-08)."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.crypto.attacks import run_attack
from app.crypto.ecc_stdlib import derive_session_keys
from app.crypto.protocol import EllipGuardSessionManager, HandshakeError
from app.server.main import app


def test_all_six_attack_simulations_pass() -> None:
    out = run_attack("all")
    results = {r["id"]: r for r in out["results"]}
    assert set(results.keys()) == {
        "mitm",
        "tamper",
        "replay",
        "invalid_point",
        "nonce_reuse",
        "bsgs_ecdlp",
    }
    assert results["mitm"]["status"] == "PROTECTED"
    assert results["tamper"]["status"] == "PROTECTED"
    assert results["replay"]["status"] == "PROTECTED"
    assert results["invalid_point"]["status"] == "PROTECTED"
    assert results["nonce_reuse"]["vulnerable_case"]["d_recovered_matches"] is True
    assert results["nonce_reuse"]["protected_case"]["distinct_r"] is True
    assert results["bsgs_ecdlp"]["status"] == "VERIFIED"


def test_perfect_forward_secrecy_sec08() -> None:
    mgr = EllipGuardSessionManager()
    mgr.run_handshake(engine="from_scratch")
    assert mgr.session is not None
    real_k_enc = mgr.session.k_enc

    # Suppose attacker compromises long-term identity private keys d_idA and d_idB
    alice_id_priv = mgr.identities["alice"].priv_d
    bob_id_pub = mgr.identities["bob"].pub_q
    from app.crypto.ecc_core import ecdh_shared_secret

    _, wrong_shared_x = ecdh_shared_secret(alice_id_priv, bob_id_pub)
    forged_keys = derive_session_keys(
        shared_x=wrong_shared_x,
        session_id=mgr.session.session_id,
        ea_x=mgr.session.alice_eph_q.x.to_bytes(32, "big"),
        eb_x=mgr.session.bob_eph_q.x.to_bytes(32, "big"),
    )
    assert forged_keys["k_enc"] != real_k_enc


def test_mitm_handshake_raises_in_protocol_manager() -> None:
    mgr = EllipGuardSessionManager()
    with pytest.raises(HandshakeError):
        mgr.run_handshake(engine="from_scratch", mallory_mitm=True, require_ecdsa_auth=True)


def test_fastapi_end_to_end_endpoints() -> None:
    client = TestClient(app)

    # Static UI & TI ITS Logo check
    r_index = client.get("/")
    assert r_index.status_code == 200
    assert "EllipGuard" in r_index.text

    r_logo = client.get("/static/assets/logo-ti-its.png")
    assert r_logo.status_code == 200
    assert r_logo.headers["content-type"] == "image/png"

    # Identity + Handshake
    assert client.post("/api/identity/generate", json={"engine": "from_scratch"}).status_code == 200
    r_hs = client.post("/api/handshake/run", json={"engine": "from_scratch", "mallory_mitm": False})
    assert r_hs.status_code == 200
    hs_data = r_hs.json()
    assert hs_data["status"] == "established"
    assert hs_data["inspector"]["secrets_match"] is True

    # E2EE Chat + Tamper + Replay
    r_chat = client.post(
        "/api/chat/send",
        json={"sender_id": "alice", "message": "Pesan rahasia terenkripsi", "tamper_ciphertext": False},
    )
    assert r_chat.status_code == 200
    assert r_chat.json()["delivery"]["delivered"] is True

    r_replay = client.post(
        "/api/chat/send",
        json={"sender_id": "alice", "message": "", "replay_previous": True},
    )
    assert r_replay.status_code == 200
    assert r_replay.json()["delivery"]["delivered"] is False

    r_tamper = client.post(
        "/api/chat/send",
        json={"sender_id": "alice", "message": "Uji tamper", "tamper_ciphertext": True},
    )
    assert r_tamper.status_code == 200
    assert r_tamper.json()["delivery"]["delivered"] is False

    # Encrypted File Transfer + Download
    r_file = client.post(
        "/api/file/send",
        data={"sender_id": "alice", "tamper_ciphertext": "false"},
        files={"file": ("laporan_uji.txt", b"Konten rahasia ECC EllipGuard", "text/plain")},
    )
    assert r_file.status_code == 200
    f_deliv = r_file.json()["delivery"]
    assert f_deliv["delivered"] is True
    assert f_deliv["hash_match"] is True

    r_dl = client.get(f_deliv["download_url"])
    assert r_dl.status_code == 200
    assert r_dl.content == b"Konten rahasia ECC EllipGuard"

    # Inspector trace, attacks, benchmark, CSV & PNG export
    r_trace = client.post("/api/inspector/trace", json={"scalar_k": 23})
    assert r_trace.status_code == 200
    assert len(r_trace.json()["all_affine_points"]) == 100

    r_atk = client.post("/api/attacks/run", json={"attack_id": "nonce_reuse"})
    assert r_atk.status_code == 200
    assert r_atk.json()["result"]["vulnerable_case"]["d_recovered_matches"] is True

    r_bench = client.post("/api/benchmark/run", json={"iterations": 3})
    assert r_bench.status_code == 200
    assert "timings" in r_bench.json()

    r_csv = client.get("/api/benchmark/export/csv")
    assert r_csv.status_code == 200
    assert "ECC_P256_Stdlib" in r_csv.text

    r_png = client.get("/api/benchmark/export/png")
    assert r_png.status_code == 200
    assert r_png.content[:4] == b"\x89PNG"
