(function () {
  var el = {
    canvas: document.getElementById("wheelCanvas"),
    spinBtn: document.getElementById("spinBtn"),
    winnerCard: document.getElementById("winnerCard"),
    winnerName: document.getElementById("winnerName"),
    clearSpotlightBtn: document.getElementById("clearSpotlightBtn"),
    launchStageBtn: document.getElementById("launchStageBtn"),
    stopStageBtn: document.getElementById("stopStageBtn"),
    autoSpotlightChk: document.getElementById("autoSpotlightChk"),
    syncRosterBtn: document.getElementById("syncRosterBtn"),
    customEntryInput: document.getElementById("customEntryInput"),
    addEntryBtn: document.getElementById("addEntryBtn"),
    entriesList: document.getElementById("entriesList"),
    roomMeta: document.getElementById("roomMeta"),
    rolePill: document.getElementById("rolePill"),
  };

  var wheel = window.SpinWheelCanvas.create(el.canvas);
  var bridge = window.SpinWheelBridge;

  var state = {
    roomContext: { roomId: "room", userId: "Host", role: "participant", participantCount: 1 },
    entries: [
      { label: "Team Lead", userId: null },
      { label: "Speaker 2", userId: null },
      { label: "Speaker 3", userId: null },
    ],
    rotation: 0,
    spinning: false,
    pendingSpinId: null,
    activeWinnerUserId: null,
  };

  function updateRoleUi() {
    var ctx = state.roomContext;
    var isHost = ctx.role === "host" || ctx.role === "cohost";
    el.rolePill.textContent = ctx.role || "participant";
    el.roomMeta.textContent = (ctx.roomId || "room") + " · " + (ctx.participantCount || 1) + " in room";
    el.launchStageBtn.disabled = !isHost;
    el.stopStageBtn.disabled = !isHost;
  }

  function renderEntries() {
    el.entriesList.textContent = "";
    state.entries.forEach(function (entry, idx) {
      var row = document.createElement("div");
      row.className = "meetify-row-item";

      var left = document.createElement("div");
      left.className = "entry-left";

      var dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = wheel.colorAt(idx);

      var label = document.createElement("span");
      label.className = "entry-label";
      label.textContent = entry.label;

      left.appendChild(dot);
      left.appendChild(label);

      var right = document.createElement("div");
      right.className = "entry-right";

      var tag = document.createElement("span");
      tag.className = "entry-tag";
      tag.textContent = entry.userId ? "in call" : "custom";

      var rm = document.createElement("button");
      rm.className = "meetify-glass-icon-btn remove-btn";
      rm.type = "button";
      rm.textContent = "×";
      rm.title = "Remove entry";
      rm.addEventListener("click", function () {
        if (state.entries.length <= 2) return;
        state.entries = state.entries.filter(function (_, i) { return i !== idx; });
        redrawAndSync();
      });

      right.appendChild(tag);
      right.appendChild(rm);
      row.appendChild(left);
      row.appendChild(right);
      el.entriesList.appendChild(row);
    });
  }

  function redraw() {
    renderEntries();
    wheel.draw(state.entries, state.rotation);
  }

  function redrawAndSync() {
    redraw();
    bridge.broadcast({
      phase: "entries",
      entries: state.entries.slice(0, 24),
      statusText: state.entries.length + " names loaded on Spin Wheel",
    }).catch(function () {});
  }

  function syncRoster() {
    bridge.fetchRoster().then(function (list) {
      if (list.length === 0) return;
      state.entries = list;
      redrawAndSync();
    });
  }

  function startSpinAnimation(payload, isInitiator) {
    if (Array.isArray(payload.entries) && payload.entries.length > 0) {
      state.entries = payload.entries;
      renderEntries();
    }

    state.spinning = true;
    el.spinBtn.disabled = true;
    el.winnerCard.classList.remove("show");

    wheel.animate({
      entries: state.entries,
      fromRotation: state.rotation,
      targetRad: payload.targetRad,
      durationMs: payload.durationMs,
      onStep: function (rot) { state.rotation = rot; },
      onComplete: function () {
        state.spinning = false;
        el.spinBtn.disabled = false;

        var winner = payload.winner || { label: "Winner", userId: null };
        el.winnerName.textContent = winner.label;
        el.winnerCard.classList.add("show");

        if (isInitiator) {
          state.activeWinnerUserId = bridge.announceWinner(
            winner,
            Boolean(payload.autoSpotlight),
            state.activeWinnerUserId
          );
        }
      },
    });
  }

  function addCustomEntry() {
    var val = String(el.customEntryInput.value || "").trim().slice(0, 28);
    if (!val) return;
    state.entries.push({ label: val, userId: null });
    el.customEntryInput.value = "";
    redrawAndSync();
  }

  el.spinBtn.addEventListener("click", function () {
    if (state.spinning || state.entries.length === 0) return;
    var pick = wheel.pickSpin(state.entries, state.rotation);
    state.pendingSpinId = pick.spinId;

    var payload = {
      phase: "spinning",
      spinId: pick.spinId,
      entries: state.entries.slice(0, 24),
      targetRad: pick.targetRad,
      durationMs: pick.durationMs,
      winner: pick.winner,
      autoSpotlight: Boolean(el.autoSpotlightChk.checked),
      statusText: "Winner: " + pick.winner.label,
    };

    bridge.broadcast(payload).catch(function () {
      state.pendingSpinId = null;
      startSpinAnimation(payload, true);
    });
  });

  el.clearSpotlightBtn.addEventListener("click", function () {
    bridge.clearWinner(state.activeWinnerUserId);
    state.activeWinnerUserId = null;
    el.winnerCard.classList.remove("show");
  });

  el.launchStageBtn.addEventListener("click", bridge.startStage);
  el.stopStageBtn.addEventListener("click", bridge.stopStage);
  el.syncRosterBtn.addEventListener("click", syncRoster);
  el.addEntryBtn.addEventListener("click", addCustomEntry);
  el.customEntryInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") addCustomEntry();
  });

  redraw();
  updateRoleUi();

  bridge.init({
    onContext: function (ctx) {
      state.roomContext = ctx;
      updateRoleUi();
      syncRoster();
    },
    onTheme: function () {
      if (!state.spinning) redraw();
    },
    onSync: function (data) {
      if (data.phase === "entries" && Array.isArray(data.entries) && data.entries.length > 0 && !state.spinning) {
        state.entries = data.entries;
        redraw();
      } else if (data.phase === "spinning") {
        var isOwner = Boolean(state.pendingSpinId && data.spinId === state.pendingSpinId);
        if (isOwner) state.pendingSpinId = null;
        startSpinAnimation(data, isOwner);
      }
    },
  });
})();
