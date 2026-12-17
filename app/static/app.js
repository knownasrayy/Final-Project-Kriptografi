(() => {
  "use strict";

  const state = {
    engine: "from_scratch",
    sessionActive: false,
    aliceCount: 0,
    bobCount: 0,
    eduCurveData: null,
    traceTimer: null,
    latencyChart: null,
    sizeChart: null,
  };

  const $ = (id) => document.getElementById(id);

  function escapeHtml(text) {
    return String(text ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function shortHex(hexStr, keep = 18) {
    if (!hexStr) return "-";
    if (hexStr.length <= keep * 2 + 4) return hexStr;
    return `${hexStr.slice(0, keep)}...${hexStr.slice(-10)}`;
  }

  async function apiJson(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || `HTTP ${res.status}`);
    }
    return data;
  }

  function triggerWireAnimation() {
    const d1 = $("wirePacketDot");
    const d2 = $("wirePacketDot2");
    [d1, d2].forEach((el) => {
      el.classList.remove("animating");
      void el.offsetWidth;
      el.classList.add("animating");
    });
  }

  // --- Tabs Navigation ---
  function switchTab(tabName) {
    const tabs = {
      workspace: { btn: $("tabBtnWorkspace"), sec: $("tabWorkspace") },
      attacks: { btn: $("tabBtnAttacks"), sec: $("tabAttacks") },
      benchmark: { btn: $("tabBtnBenchmark"), sec: $("tabBenchmark") },
    };
    Object.entries(tabs).forEach(([key, pair]) => {
      const active = key === tabName;
      pair.btn.classList.toggle("active", active);
      pair.sec.classList.toggle("hidden", !active);
    });
  }

  $("tabBtnWorkspace").addEventListener("click", () => switchTab("workspace"));
  $("tabBtnAttacks").addEventListener("click", () => switchTab("attacks"));
  $("tabBtnBenchmark").addEventListener("click", () => switchTab("benchmark"));

  // --- Identity & Session UI Updates ---
  function applyState(appState) {
    state.engine = appState.engine;
    state.sessionActive = appState.session_active;
    $("engineSelect").value = appState.engine;

    if (appState.identities?.alice) {
      $("aliceFingerprint").textContent = appState.identities.alice.fingerprint;
    }
    if (appState.identities?.bob) {
      $("bobFingerprint").textContent = appState.identities.bob.fingerprint;
    }

    const dot = $("sessionStatusDot");
    const txt = $("sessionStatusText");
    if (appState.session_active) {
      dot.className = "w-2 h-2 rounded-full bg-[#12B0A2]";
      txt.textContent = `E2EE Aktif (${appState.session_id.slice(0, 8)})`;
    } else {
      dot.className = "w-2 h-2 rounded-full bg-[#FDBB16]";
      txt.textContent = "Sesi belum aktif";
    }

    if (appState.inspector) {
      renderInspector(appState.inspector);
    }
  }

  function renderInspector(ins) {
    const badge = $("secretMatchBadge");
    if (ins.secrets_match && ins.ecdsa_auth_verified) {
      badge.textContent = "S_Alice == S_Bob (Verified)";
      badge.className = "text-[11px] font-mono-tech px-2 py-0.5 rounded border border-[#12B0A2] bg-teal-50 text-[#12B0A2] font-medium";
    } else if (ins.secrets_match && !ins.ecdsa_auth_verified) {
      badge.textContent = "Peringatan: Tanpa Auth ECDSA";
      badge.className = "text-[11px] font-mono-tech px-2 py-0.5 rounded border border-[#FDBB16] bg-amber-50 text-amber-800 font-medium";
    } else {
      badge.textContent = "S_Alice != S_Bob (MITM!)";
      badge.className = "text-[11px] font-mono-tech px-2 py-0.5 rounded border border-[#B31E23] bg-red-50 text-[#B31E23] font-medium";
    }

    $("handshakeLatencyTag").textContent = `Handshake: ${ins.handshake_ms} ms (${ins.engine})`;
    $("inspectorDetails").innerHTML = `
      <div><span class="text-[#75BDE0]">E_A.x:</span> ${escapeHtml(shortHex(ins.alice_ephemeral_pub.x))}</div>
      <div><span class="text-[#75BDE0]">E_B.x:</span> ${escapeHtml(shortHex(ins.bob_ephemeral_pub.x))}</div>
      <div><span class="text-[#12B0A2]">S_A.x:</span> ${escapeHtml(shortHex(ins.shared_secret_alice.x))}</div>
      <div><span class="text-[#12B0A2]">S_B.x:</span> ${escapeHtml(shortHex(ins.shared_secret_bob.x))}</div>
      <div><span class="text-[#FDBB16]">Salt :</span> ${escapeHtml(shortHex(ins.hkdf.salt_hex))}</div>
      <div><span class="text-[#FDBB16]">K_enc:</span> ${escapeHtml(shortHex(ins.hkdf.k_enc_hex))}</div>
    `;
  }

  function showSecurityAlert(msg) {
    const box = $("bobSecurityAlert");
    const txt = $("bobSecurityAlertText");
    if (!msg) {
      box.classList.add("hidden");
      txt.textContent = "";
    } else {
      box.classList.remove("hidden");
      txt.textContent = msg;
    }
  }

  function appendAliceLog(title, body, meta) {
    const feed = $("aliceFeed");
    if (state.aliceCount === 0) feed.innerHTML = "";
    state.aliceCount += 1;
    $("aliceOutCount").textContent = `${state.aliceCount} item`;
    const div = document.createElement("div");
    div.className = "p-2.5 rounded-lg bg-[#F4F7FB] border border-[#E6EDF7]";
    div.innerHTML = `
      <div class="flex items-center justify-between text-[11px] text-slate-500 mb-1">
        <span class="font-semibold text-[#127BBE]">${escapeHtml(title)}</span>
        <span class="font-mono-tech">${escapeHtml(meta)}</span>
      </div>
      <div class="text-[#231F20] break-words">${escapeHtml(body)}</div>
    `;
    feed.prepend(div);
  }

  function appendBobChat(delivery) {
    const feed = $("bobFeed");
    if (state.bobCount === 0) feed.innerHTML = "";
    state.bobCount += 1;
    $("bobInCount").textContent = `${state.bobCount} item`;

    const div = document.createElement("div");
    if (delivery.delivered) {
      div.className = "p-2.5 rounded-lg bg-white border border-[#12B0A2]";
      div.innerHTML = `
        <div class="flex items-center justify-between text-[11px] mb-1">
          <span class="font-semibold text-[#12B0A2]">ECDSA + AES-GCM Valid</span>
          <span class="font-mono-tech text-slate-500">${escapeHtml(delivery.sender_id)} -> seq #${delivery.seq_no}</span>
        </div>
        <div class="text-[#231F20] break-words">${escapeHtml(delivery.plaintext)}</div>
      `;
    } else {
      div.className = "p-2.5 rounded-lg bg-red-50 border border-[#B31E23]";
      div.innerHTML = `
        <div class="flex items-center justify-between text-[11px] mb-1">
          <span class="font-semibold text-[#B31E23]">DITOLAK (${escapeHtml(delivery.action)})</span>
          <span class="font-mono-tech text-[#B31E23]">seq #${delivery.seq_no}</span>
        </div>
        <div class="text-[#B31E23] font-mono-tech text-[11px]">${escapeHtml(delivery.error)}</div>
      `;
    }
    feed.prepend(div);
  }

  function appendBobFile(delivery) {
    const feed = $("bobFeed");
    if (state.bobCount === 0) feed.innerHTML = "";
    state.bobCount += 1;
    $("bobInCount").textContent = `${state.bobCount} item`;

    const div = document.createElement("div");
    if (delivery.delivered) {
      div.className = "p-3 rounded-lg bg-[#F4F7FB] border border-[#12B0A2] space-y-1.5";
      div.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="font-semibold text-[#192841]">${escapeHtml(delivery.filename)}</span>
          <span class="text-[11px] font-mono-tech text-[#12B0A2]">SHA-256 Cocok</span>
        </div>
        <div class="text-[11px] font-mono-tech text-slate-600 break-all">
          SHA-256: ${escapeHtml(delivery.sha256_receiver.slice(0, 28))}... (${delivery.size_bytes} B)
        </div>
        <a href="${escapeHtml(delivery.download_url)}" class="inline-block px-2.5 py-1 rounded text-[11px] font-medium bg-[#127BBE] text-white hover:bg-[#233F7C]">
          Unduh File Terverifikasi
        </a>
      `;
    } else {
      div.className = "p-3 rounded-lg bg-red-50 border border-[#B31E23] text-[#B31E23] text-[11px] font-mono-tech";
      div.textContent = `File "${delivery.filename}" ditolak: ${delivery.error}`;
    }
    feed.prepend(div);
  }

  function renderWirePacket(packet) {
    $("wireJsonViewer").textContent = JSON.stringify(packet, null, 2);
    triggerWireAnimation();
  }

  // --- Workspace Actions ---
  $("engineSelect").addEventListener("change", async (e) => {
    try {
      const data = await apiJson("/api/identity/generate", {
        method: "POST",
        body: JSON.stringify({ engine: e.target.value }),
      });
      applyState(data);
      showSecurityAlert(null);
    } catch (err) {
      showSecurityAlert(err.message);
    }
  });

  $("btnGenerateKeys").addEventListener("click", async () => {
    try {
      const data = await apiJson("/api/identity/generate", {
        method: "POST",
        body: JSON.stringify({ engine: $("engineSelect").value }),
      });
      applyState(data);
      showSecurityAlert(null);
    } catch (err) {
      showSecurityAlert(err.message);
    }
  });

  $("btnStartHandshake").addEventListener("click", async () => {
    showSecurityAlert(null);
    try {
      const data = await apiJson("/api/handshake/run", {
        method: "POST",
        body: JSON.stringify({
          engine: $("engineSelect").value,
          mallory_mitm: $("toggleMitm").checked,
          require_ecdsa_auth: $("toggleRequireEcdsa").checked,
        }),
      });
      triggerWireAnimation();
      if (data.blocked) {
        applyState(data.state);
        showSecurityAlert(data.error);
        $("wireJsonViewer").textContent = JSON.stringify(
          { event: "HANDSHAKE_ABORTED", reason: data.error },
          null,
          2
        );
      } else {
        applyState(data.state);
        $("wireJsonViewer").textContent = JSON.stringify(
          {
            event: "ECDHE_HANDSHAKE_COMPLETE",
            session_id: data.inspector.session_id,
            alice_ephemeral_x: data.inspector.alice_ephemeral_pub.x,
            bob_ephemeral_x: data.inspector.bob_ephemeral_pub.x,
            ecdsa_auth_verified: data.inspector.ecdsa_auth_verified,
            secrets_match: data.inspector.secrets_match,
          },
          null,
          2
        );
      }
    } catch (err) {
      showSecurityAlert(err.message);
    }
  });

  async function handleChatSend(senderId, messageText, replay = false) {
    showSecurityAlert(null);
    try {
      const res = await apiJson("/api/chat/send", {
        method: "POST",
        body: JSON.stringify({
          sender_id: senderId,
          message: messageText,
          tamper_ciphertext: $("toggleTamper").checked,
          replay_previous: replay,
        }),
      });
      renderWirePacket(res.wire_packet);
      if (!replay) {
        appendAliceLog(
          senderId === "alice" ? "Alice -> Bob" : "Bob -> Alice",
          messageText,
          `seq #${res.wire_packet.seq_no}`
        );
      }
      appendBobChat(res.delivery);
      if (!res.delivery.delivered) {
        showSecurityAlert(res.delivery.error);
      }
    } catch (err) {
      showSecurityAlert(err.message);
    }
  }

  $("aliceChatForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("aliceMessageInput");
    const msg = input.value.trim();
    if (!msg) return;
    await handleChatSend("alice", msg, false);
  });

  $("bobChatForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("bobMessageInput");
    const msg = input.value.trim();
    if (!msg) return;
    await handleChatSend("bob", msg, false);
  });

  $("btnReplayPacket").addEventListener("click", async () => {
    await handleChatSend("alice", "", true);
  });

  $("aliceFileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    showSecurityAlert(null);
    const fileInput = $("aliceFileInput");
    const file = fileInput.files?.[0];
    if (!file) {
      showSecurityAlert("Pilih file terlebih dahulu (maks. 10 MB).");
      return;
    }
    const formData = new FormData();
    formData.append("sender_id", "alice");
    formData.append("tamper_ciphertext", $("toggleTamper").checked ? "true" : "false");
    formData.append("file", file);

    try {
      const res = await fetch("/api/file/send", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);
      renderWirePacket(data.wire_packet);
      appendAliceLog("File Terkirim", `${file.name} (${file.size} B)`, `seq #${data.wire_packet.seq_no}`);
      appendBobFile(data.delivery);
      if (!data.delivery.delivered) {
        showSecurityAlert(data.delivery.error);
      }
    } catch (err) {
      showSecurityAlert(err.message);
    }
  });

  // --- Interactive F_97 Elliptic Curve Visualizer ---
  function drawCurveCanvas(traceData, highlightStepIdx = -1) {
    const canvas = $("eccCurveCanvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const pad = 22;
    const p = traceData.curve.p;
    const mapX = (x) => pad + (x / (p - 1)) * (W - 2 * pad);
    const mapY = (y) => H - pad - (y / (p - 1)) * (H - 2 * pad);

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // Light grid
    ctx.strokeStyle = "#E6EDF7";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gx = pad + (i / 4) * (W - 2 * pad);
      const gy = pad + (i / 4) * (H - 2 * pad);
      ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, H - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, gy); ctx.lineTo(W - pad, gy); ctx.stroke();
    }

    // All 100 affine points on GF(97)
    ctx.fillStyle = "#CBD7E8";
    for (const pt of traceData.all_affine_points) {
      ctx.beginPath();
      ctx.arc(mapX(pt.x), mapY(pt.y), 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw trajectory for Double-and-Add steps up to highlightStepIdx
    const limit = highlightStepIdx >= 0 ? highlightStepIdx + 1 : traceData.steps.length;
    ctx.strokeStyle = "#75BDE0";
    ctx.lineWidth = 1.25;
    for (let i = 0; i < limit; i++) {
      const st = traceData.steps[i];
      if (!st.before.is_infinity && !st.after.is_infinity) {
        ctx.beginPath();
        ctx.moveTo(mapX(st.before.x), mapY(st.before.y));
        ctx.lineTo(mapX(st.after.x), mapY(st.after.y));
        ctx.stroke();
      }
    }

    // Base point G
    const g = traceData.curve.G;
    ctx.fillStyle = "#FDBB16";
    ctx.strokeStyle = "#192841";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(mapX(g.x), mapY(g.y), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Active / final point
    const activePt =
      highlightStepIdx >= 0 && traceData.steps[highlightStepIdx]
        ? traceData.steps[highlightStepIdx].after
        : traceData.result_point;
    if (activePt && !activePt.is_infinity) {
      ctx.fillStyle = "#127BBE";
      ctx.strokeStyle = "#233F7C";
      ctx.beginPath();
      ctx.arc(mapX(activePt.x), mapY(activePt.y), 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = "#192841";
    ctx.font = "10px 'JetBrains Mono', monospace";
    ctx.fillText("G(4,38)", 6, 13);
    ctx.fillText(`kG=${traceData.result_point.is_infinity ? "O" : `(${traceData.result_point.x},${traceData.result_point.y})`}`, W - 88, 13);
  }

  async function loadTrace(k, animate = false) {
    if (state.traceTimer) {
      clearInterval(state.traceTimer);
      state.traceTimer = null;
    }
    const data = await apiJson("/api/inspector/trace", {
      method: "POST",
      body: JSON.stringify({ scalar_k: Number(k) }),
    });
    state.eduCurveData = data;
    const resPt = data.result_point.is_infinity ? "O" : `(${data.result_point.x}, ${data.result_point.y})`;
    $("traceSummary").textContent = `${k} = 0b${data.scalar_binary} | ${k}*G = ${resPt} (${data.steps.length} langkah)`;

    const listEl = $("traceStepsList");
    listEl.innerHTML = data.steps
      .map(
        (s, idx) => `
      <div data-step-idx="${idx}" class="px-1.5 py-1 rounded border border-transparent flex items-center justify-between gap-1">
        <span class="${s.operation === "ADD" ? "text-[#127BBE] font-medium" : "text-slate-600"}">
          #${s.step} ${s.operation}
        </span>
        <span class="text-[#192841]">${escapeHtml(s.after.text)}</span>
      </div>`
      )
      .join("");

    if (!animate || data.steps.length === 0) {
      drawCurveCanvas(data, -1);
      return;
    }

    let idx = 0;
    drawCurveCanvas(data, 0);
    state.traceTimer = setInterval(() => {
      listEl.querySelectorAll("[data-step-idx]").forEach((el, i) => {
        el.classList.toggle("bg-[#F4F7FB]", i === idx);
        el.classList.toggle("border-[#127BBE]", i === idx);
      });
      drawCurveCanvas(data, idx);
      idx += 1;
      if (idx >= data.steps.length) {
        clearInterval(state.traceTimer);
        state.traceTimer = null;
      }
    }, 240);
  }

  $("scalarKSlider").addEventListener("input", (e) => {
    $("scalarKVal").textContent = e.target.value;
    loadTrace(e.target.value, false).catch(() => {});
  });

  $("btnAnimateTrace").addEventListener("click", () => {
    loadTrace($("scalarKSlider").value, true).catch(() => {});
  });

  // --- Tab 2: Attack Lab ---
  const ATTACK_DESCRIPTIONS = [
    { id: "mitm", title: "1. Man-in-the-Middle (MITM) Attack", subtitle: "ECDH polos vs Authenticated ECDHE bertanda tangan ECDSA" },
    { id: "tamper", title: "2. Ciphertext & AAD Bit-Flip Tampering", subtitle: "Uji integritas 1-bit flip pada AES-256-GCM + ECDSA" },
    { id: "replay", title: "3. Packet Replay Attack", subtitle: "Pengiriman ulang paket valid dengan seq_no lama" },
    { id: "invalid_point", title: "4. Invalid Curve Point & Infinity Injection", subtitle: "Validasi keanggotaan kurva & penolakan titik O" },
    { id: "nonce_reuse", title: "5. ECDSA Nonce Reuse Key Recovery", subtitle: "Pemulihan kunci privat d secara aljabar vs RFC 6979" },
    { id: "bsgs_ecdlp", title: "6. ECDLP Complexity (Baby-Step Giant-Step)", subtitle: "Pertumbuhan waktu pemecahan kurva 10–20 bit vs P-256" },
  ];

  function renderAttackPlaceholders() {
    $("attacksGrid").innerHTML = ATTACK_DESCRIPTIONS.map(
      (a) => `
      <div class="eg-card p-4 space-y-3" id="attackCard_${a.id}">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold text-[#192841]">${escapeHtml(a.title)}</h3>
            <p class="text-xs text-slate-500">${escapeHtml(a.subtitle)}</p>
          </div>
          <button
            data-attack="${a.id}"
            class="btn-run-attack px-3 py-1.5 rounded-lg text-xs font-medium bg-[#233F7C] text-white hover:bg-[#127BBE] transition shrink-0"
          >
            Jalankan Simulasi
          </button>
        </div>
        <div id="attackResult_${a.id}" class="text-xs text-slate-500 bg-[#F4F7FB] border border-[#E6EDF7] rounded-lg p-3">
          Klik "Jalankan Simulasi" untuk melihat hasil eksperimen.
        </div>
      </div>`
    ).join("");

    document.querySelectorAll(".btn-run-attack").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-attack");
        const box = $(`attackResult_${id}`);
        box.textContent = "Menjalankan simulasi...";
        const data = await apiJson("/api/attacks/run", {
          method: "POST",
          body: JSON.stringify({ attack_id: id }),
        });
        renderAttackResult(data.result);
      });
    });
  }

  function renderAttackResult(res) {
    const box = $(`attackResult_${res.id}`);
    if (!box) return;

    if (res.id === "bsgs_ecdlp") {
      const rows = res.runs
        .map(
          (r) => `
        <tr class="border-t border-[#E6EDF7]">
          <td class="py-1 pr-2">${escapeHtml(r.curve)}</td>
          <td class="py-1 pr-2">${r.order_n}</td>
          <td class="py-1 pr-2">${r.recovered_d} == ${r.target_d}</td>
          <td class="py-1 pr-2">${r.steps_taken}</td>
          <td class="py-1">${r.elapsed_ms} ms</td>
        </tr>`
        )
        .join("");
      box.className = "text-xs bg-white border border-[#127BBE] rounded-lg p-3 space-y-2";
      box.innerHTML = `
        <div class="font-semibold text-[#233F7C]">Status: ${escapeHtml(res.status)}</div>
        <table class="w-full text-[11px] font-mono-tech text-left">
          <thead><tr class="text-slate-500"><th>Kurva</th><th>Orde n</th><th>d Pulih</th><th>Langkah</th><th>Waktu</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="text-[11px] text-slate-600">
          <strong>NIST P-256:</strong> ${escapeHtml(res.p256_comparison.expected_ops_approx)} — ${escapeHtml(res.takeaway)}
        </div>
      `;
      return;
    }

    let extraNonceHtml = "";
    if (res.id === "nonce_reuse") {
      extraNonceHtml = `
        <div class="mt-1.5 p-2 rounded bg-[#192841] text-[#E2ECF7] font-mono-tech text-[10px] break-all space-y-0.5">
          <div>r1 == r2: ${res.vulnerable_case.r_identical} | k pulih: ${res.vulnerable_case.k_recovered_matches}</div>
          <div>d asli : ${escapeHtml(shortHex(res.vulnerable_case.d_original_hex, 22))}</div>
          <div>d pulih: ${escapeHtml(shortHex(res.vulnerable_case.d_recovered_hex, 22))} (Match: ${res.vulnerable_case.d_recovered_matches})</div>
        </div>
      `;
    }

    box.className = "text-xs bg-white border border-[#12B0A2] rounded-lg p-3 space-y-2";
    box.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div class="p-2.5 rounded border border-[#B31E23] bg-red-50">
          <div class="font-semibold text-[#B31E23]">${escapeHtml(res.vulnerable_case.label)}</div>
          <div class="text-[11px] text-[#231F20] mt-1">${escapeHtml(res.vulnerable_case.detail)}</div>
          ${extraNonceHtml}
        </div>
        <div class="p-2.5 rounded border border-[#12B0A2] bg-teal-50">
          <div class="font-semibold text-[#12B0A2]">${escapeHtml(res.protected_case.label)}</div>
          <div class="text-[11px] text-[#231F20] mt-1">${escapeHtml(res.protected_case.detail)}</div>
        </div>
      </div>
      <div class="text-[11px] text-slate-600"><strong>Kesimpulan:</strong> ${escapeHtml(res.takeaway)}</div>
    `;
  }

  $("btnRunAllAttacks").addEventListener("click", async () => {
    const btn = $("btnRunAllAttacks");
    btn.disabled = true;
    btn.textContent = "Menjalankan 6 Simulasi...";
    try {
      const data = await apiJson("/api/attacks/run", {
        method: "POST",
        body: JSON.stringify({ attack_id: "all" }),
      });
      data.results.forEach(renderAttackResult);
    } finally {
      btn.disabled = false;
      btn.textContent = "Jalankan Semua 6 Simulasi";
    }
  });

  // --- Tab 3: Benchmark Charts (ITS 2026 Palette + Work Sans) ---
  function renderBenchmark(data) {
    $("statKeyRatio").textContent = data.highlights.key_size_ratio;
    $("statSigRatio").textContent = data.highlights.signature_size_ratio;
    $("statKeygenSpeedup").textContent = data.highlights.keygen_speedup_ecc_vs_rsa;

    Chart.defaults.font.family = "'Montserrat', sans-serif";
    Chart.defaults.color = "#231F20";

    const ops = ["keygen", "key_exchange", "sign", "verify"];
    const opLabels = ["KeyGen", "Key Exchange", "Sign", "Verify"];
    const t = data.timings;

    if (state.latencyChart) state.latencyChart.destroy();
    state.latencyChart = new Chart($("benchLatencyChart"), {
      type: "bar",
      data: {
        labels: opLabels,
        datasets: [
          {
            label: "ECC P-256 (Stdlib)",
            data: ops.map((o) => t.ecc_stdlib[o].mean_ms),
            backgroundColor: "#127BBE",
            borderRadius: 4,
          },
          {
            label: "ECC P-256 (From-Scratch)",
            data: ops.map((o) => t.ecc_from_scratch[o].mean_ms),
            backgroundColor: "#75BDE0",
            borderRadius: 4,
          },
          {
            label: "RSA-3072 (Stdlib)",
            data: ops.map((o) => t.rsa_3072[o].mean_ms),
            backgroundColor: "#233F7C",
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            type: "logarithmic",
            grid: { color: "#E6EDF7" },
            title: { display: true, text: "ms (skala log)" },
          },
          x: { grid: { display: false } },
        },
        plugins: { legend: { position: "bottom" } },
      },
    });

    const sz = data.sizes;
    if (state.sizeChart) state.sizeChart.destroy();
    state.sizeChart = new Chart($("benchSizeChart"), {
      type: "bar",
      data: {
        labels: ["Public Key (DER)", "Private Key (DER)", "Signature"],
        datasets: [
          {
            label: "ECC P-256 (Bytes)",
            data: [
              sz.ecc_p256.public_key_der_bytes,
              sz.ecc_p256.private_key_der_bytes,
              sz.ecc_p256.signature_bytes,
            ],
            backgroundColor: "#127BBE",
            borderRadius: 4,
          },
          {
            label: "RSA-3072 (Bytes)",
            data: [
              sz.rsa_3072.public_key_der_bytes,
              sz.rsa_3072.private_key_der_bytes,
              sz.rsa_3072.signature_bytes,
            ],
            backgroundColor: "#FDBB16",
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { grid: { color: "#E6EDF7" }, title: { display: true, text: "Bytes" } },
          x: { grid: { display: false } },
        },
        plugins: { legend: { position: "bottom" } },
      },
    });

    $("throughputTableBody").innerHTML = data.throughput
      .map(
        (r) => `
      <tr>
        <td class="py-2 pr-4 font-medium text-[#192841]">${escapeHtml(r.payload)}</td>
        <td class="py-2 pr-4">${r.encrypt_ms} ms</td>
        <td class="py-2 pr-4">${r.decrypt_ms} ms</td>
        <td class="py-2 pr-4 text-[#127BBE]">${r.encrypt_mb_s} MB/s</td>
        <td class="py-2 text-[#12B0A2]">${r.decrypt_mb_s} MB/s</td>
      </tr>`
      )
      .join("");
  }

  $("btnRunBenchmark").addEventListener("click", async () => {
    const btn = $("btnRunBenchmark");
    btn.disabled = true;
    btn.textContent = "Mengukur...";
    try {
      const iters = Number($("benchIterations").value) || 12;
      const data = await apiJson("/api/benchmark/run", {
        method: "POST",
        body: JSON.stringify({ iterations: iters }),
      });
      renderBenchmark(data);
    } finally {
      btn.disabled = false;
      btn.textContent = "Jalankan Benchmark";
    }
  });

  // --- WebSocket Network Listener ---
  function connectWebSocket() {
    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${window.location.host}/ws/network`);
    ws.onopen = () => {
      $("wsBadge").textContent = "WS Live";
      $("wsBadge").className = "text-[11px] font-mono-tech px-2 py-0.5 rounded bg-teal-50 border border-[#12B0A2] text-[#12B0A2]";
    };
    ws.onclose = () => {
      $("wsBadge").textContent = "WS Off";
      $("wsBadge").className = "text-[11px] font-mono-tech px-2 py-0.5 rounded bg-[#F4F7FB] border border-[#CBD7E8] text-slate-500";
    };
  }

  // --- Initial Boot ---
  async function init() {
    renderAttackPlaceholders();
    connectWebSocket();
    const st = await apiJson("/api/state");
    applyState(st);
    await loadTrace(23, false);
  }

  init().catch((err) => console.error("EllipGuard init error:", err));
})();
