(function () {
  function api() {
    return window.meetify || null;
  }

  function safeCall(promise) {
    return promise && typeof promise.catch === "function"
      ? promise.catch(function () {})
      : Promise.resolve();
  }

  function init(handlers) {
    var sdk = api();
    if (!sdk) return;

    sdk.onEvent(function (evName, payload) {
      if (evName === "context" && payload && handlers.onContext) {
        handlers.onContext(payload);
      } else if (evName === "theme" && payload && handlers.onTheme) {
        handlers.onTheme(payload);
      } else if (evName === "sync" && payload && payload.data && handlers.onSync) {
        handlers.onSync(payload.data);
      }
    });

    sdk.ready();

    if (sdk.getContext && handlers.onContext) {
      safeCall(sdk.getContext().then(function (ctx) {
        if (ctx) handlers.onContext(ctx);
      }));
    }
    if (sdk.getTheme && handlers.onTheme) {
      safeCall(sdk.getTheme().then(function (theme) {
        if (theme) handlers.onTheme(theme);
      }));
    }
  }

  function fetchRoster() {
    var sdk = api();
    if (!sdk || !sdk.getParticipants) return Promise.resolve([]);
    return sdk.getParticipants()
      .then(function (res) {
        var list = res && Array.isArray(res.participants) ? res.participants : [];
        if (list.length === 0) return [];
        var mapped = list.slice(0, 24).map(function (p) {
          return { label: String(p.name || p.userId || "Guest"), userId: String(p.userId || "") };
        });
        if (mapped.length === 1) mapped.push({ label: "Bonus Turn", userId: null });
        return mapped;
      })
      .catch(function () { return []; });
  }

  function broadcast(payload) {
    var sdk = api();
    if (!sdk || !sdk.broadcastState) return Promise.reject(new Error("unavailable"));
    return sdk.broadcastState("wheel", payload);
  }

  function announceWinner(winner, autoSpotlight, previousUserId) {
    var sdk = api();
    if (!sdk) return null;

    if (sdk.showToast) {
      safeCall(sdk.showToast("Spin Wheel picked: " + winner.label));
    }

    if (!winner.userId || !autoSpotlight) return previousUserId;

    if (previousUserId && previousUserId !== winner.userId && sdk.clearParticipantBadge) {
      safeCall(sdk.clearParticipantBadge(previousUserId));
    }
    if (sdk.setParticipantBadge) {
      safeCall(sdk.setParticipantBadge(winner.userId, {
        iconToken: "star",
        label: "Winner",
        tone: "warning",
      }));
    }
    if (sdk.setSharedPin) {
      safeCall(sdk.setSharedPin(winner.userId));
    }
    return winner.userId;
  }

  function clearWinner(previousUserId) {
    var sdk = api();
    if (!sdk) return;
    if (previousUserId && sdk.clearParticipantBadge) {
      safeCall(sdk.clearParticipantBadge(previousUserId));
    }
    if (sdk.setSharedPin) {
      safeCall(sdk.setSharedPin(null));
    }
  }

  function startStage() {
    var sdk = api();
    if (!sdk || !sdk.startStage) return;
    sdk.startStage({ title: "Spin Wheel" }).catch(function (err) {
      if (sdk.showToast) {
        safeCall(sdk.showToast(String(err && err.message ? err.message : "Host role required")));
      }
    });
  }

  function stopStage() {
    var sdk = api();
    if (sdk && sdk.stopStage) safeCall(sdk.stopStage());
  }

  window.SpinWheelBridge = {
    init: init,
    fetchRoster: fetchRoster,
    broadcast: broadcast,
    announceWinner: announceWinner,
    clearWinner: clearWinner,
    startStage: startStage,
    stopStage: stopStage,
  };
})();
