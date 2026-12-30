(() => {
  const ctx = document.getElementById("intel_exo2").getContext("2d");
  const heights = [1, 3, 2, 1, 2, 1, 5, 3, 3, 4, 2];
  const colors = ["#173648", "#007464", "#9b4324", "#345c89", "#007464"];
  const x = i => 22 + 56 * i;

  ctx.fillStyle = "#f3f7f4";
  ctx.fillRect(0, 0, 660, 340);
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  heights.forEach((height, i) => {
    ctx.fillStyle = "#173648";
    ctx.fillText(height, x(i) + 28, 310);
    ctx.strokeStyle = "#c5d8ce";
    ctx.strokeRect(x(i), 282 - 52 * height, 56, 52 * height);
  });

  // One continuous run of columns at a given height takes one stroke.
  ctx.lineWidth = 34;
  ctx.lineCap = "round";
  let stroke = 0;
  for (let level = 1; level <= Math.max(...heights); ++level) {
    const y = 308 - 52 * level;
    for (let i = 0; i < heights.length; ++i) {
      if (heights[i] < level) continue;
      const start = i;
      while (heights[i + 1] >= level) ++i;
      ctx.strokeStyle = colors[level - 1];
      ctx.beginPath();
      ctx.moveTo(x(start) + 22, y);
      ctx.lineTo(x(i + 1) - 22, y);
      ctx.stroke();
      ctx.fillStyle = "white";
      ctx.fillText(++stroke, x(start) + 28, y + 1);
    }
  }
})();
