(function () {
  var BASE_PALETTE = ["#06B6D4", "#10B981", "#F59E0B", "#EC4899", "#8B5CF6", "#3B82F6", "#14B8A6"];

  function readCssVar(name, fallback) {
    try {
      var val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return val || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getPalette() {
    return [readCssVar("--chat-accent", "#6366F1")].concat(BASE_PALETTE);
  }

  function colorAt(index) {
    var palette = getPalette();
    return palette[index % palette.length];
  }

  function pickSpin(entries, currentRotation) {
    var count = entries.length;
    var arc = (Math.PI * 2) / count;
    var randomBytes = new Uint32Array(1);
    window.crypto.getRandomValues(randomBytes);

    var winnerIndex = randomBytes[0] % count;
    var desiredMod = (-Math.PI / 2 - (winnerIndex + 0.5) * arc) % (Math.PI * 2);
    var base = currentRotation - (currentRotation % (Math.PI * 2));
    var targetRad = base + Math.PI * 12 + desiredMod;
    if (targetRad <= currentRotation + Math.PI * 4) targetRad += Math.PI * 2;

    return {
      spinId: Date.now() + "-" + randomBytes[0],
      winner: entries[winnerIndex],
      targetRad: targetRad,
      durationMs: 4200,
    };
  }

  function createWheelRenderer(canvas) {
    var ctx = canvas.getContext("2d");
    var rafId = 0;

    function draw(entries, rotation) {
      var w = canvas.width;
      var h = canvas.height;
      var cx = w / 2;
      var cy = h / 2;
      var radius = Math.min(cx, cy) - 14;
      var strokeColor = readCssVar("--chat-panel-bg", "#111214");
      var count = entries.length || 1;
      var arc = (Math.PI * 2) / count;

      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < count; i++) {
        var item = entries[i] || { label: "Empty" };
        var start = rotation + i * arc;
        var end = start + arc;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = colorAt(i);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + arc / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 22px system-ui, sans-serif";
        ctx.fillText(String(item.label || "").slice(0, 18), radius - 26, 8);
        ctx.restore();
      }
    }

    function animate(options) {
      if (rafId) cancelAnimationFrame(rafId);

      var startRot = options.fromRotation;
      var targetRot = Number(options.targetRad) || startRot + Math.PI * 10;
      var duration = Math.min(8000, Math.max(1500, Number(options.durationMs) || 4200));
      var startTs = performance.now();

      function frame(now) {
        var t = Math.min(1, (now - startTs) / duration);
        var ease = 1 - Math.pow(1 - t, 3);
        var current = startRot + (targetRot - startRot) * ease;
        draw(options.entries, current);
        if (options.onStep) options.onStep(current);

        if (t < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          rafId = 0;
          if (options.onComplete) options.onComplete(current);
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    return {
      draw: draw,
      animate: animate,
      colorAt: colorAt,
      pickSpin: pickSpin,
    };
  }

  window.SpinWheelCanvas = { create: createWheelRenderer };
})();
