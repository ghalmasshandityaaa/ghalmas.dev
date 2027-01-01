export const feeds = Array.from({ length: 20 }, (_, i) => {
  const col = i % 4;
  const row = Math.floor(i / 4);
  const x = 54 + col * 68;
  const y = 162 + row * 75 - col * 32;
  const bend = 220 + row * 40;
  const end = 288 + row * 18;
  return {
    x,
    y,
    bend,
    end,
    trail: `M${x + 26} ${y - 3}C${x + 145} ${y - 41} 316 ${bend} 506 ${end}`,
  };
});
