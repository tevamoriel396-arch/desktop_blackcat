// Small diagonal trot. One pair of paws bears weight while the other recovers.
function drawRun(t) {
  const { sin, cos, PI, abs } = Math;
  const halfLap = 1.42, turn = .56, stride = .595, size = .95;
  const straight = halfLap - turn;
  const speed = 372 / (straight + 2 * turn / PI);
  const radius = speed * turn / PI;
  const wrap = x => x - Math.floor(x);

  // Ease into each bend along an arc. The nose leads the shoulders through it.
  function course(time) {
    const laps = time / halfLap + .5;
    const sign = Math.floor(laps) % 2 ? -1 : 1;
    const u = (wrap(laps) - .5) * halfLap;
    const bend = Math.max(0, abs(u) - straight / 2) * PI / turn;
    const x = sign * (bend ? Math.sign(u) * (speed * straight / 2 + radius * sin(bend)) : speed * u);
    return { x, yaw: sign * cos(bend), front: sin(bend) };
  }

  const { x, yaw, front } = course(t);
  const phase = wrap(t / stride);
  const beat = 4 * PI * (phase - .18);
  const reach = stride * speed / size;
  const rise = 11 * (1 - cos(beat));
  const span = 81 + 6 * sin(beat - .6);
  const hip = -span * yaw, shoulder = span * yaw;
  const pelvisY = -142 - rise - front * 44 + 5 * sin(beat);
  const shoulderY = -145 - rise - 3 * sin(beat);
  const fur = '#252328', ink = '#17161b';
  const ground = 765 - 22 * (x / 186) ** 2;

  c.save();
  c.translate(450 + x, ground);
  c.scale(size, size);
  ellipse(0, -12 * front, 98 + 74 * abs(yaw) - rise * .45, 12 + 14 * front, '#7443541b');

  // Stance has linear travel relative to the trunk, keeping each planted
  // paw still on the ground. During swing it folds back, then reaches ahead.
  function leg(fore, near) {
    const p = wrap(phase + (near === fore ? 0 : .5));
    const swing = Math.max(0, (p - .37) / .63);
    const fold = sin(swing * PI);
    const forward = .185 - p + swing * swing * (3 - 2 * swing);
    const lift = fold * (34 + (fore ? 12 : -8) * cos(swing * PI));
    const baseX = (fore ? 1 : -1) * 81 * yaw;
    const rootX = baseX + (near ? -1 : 1) * front * 45;
    const rootY = (fore ? shoulderY : pelvisY) + 10;
    const footX = rootX + yaw * (reach * forward + (fore ? 15 : -2));
    const footY = -19 - (near ? 0 : 9 * abs(yaw)) - (fore ? 0 : 48 * front) - lift * (1 + .48 * front);
    const midX = rootX + (footX - rootX) * .38 + yaw * (fore ? -24 - 9 * fold : 25 + 6 * fold);
    const midY = rootY + .41 * (footY - rootY);
    const wristX = footX - yaw * (fore ? 12 + 7 * fold : 25 + 8 * fold);
    const wristY = footY - (fore ? 24 : 35) - 7 * fold;
    const coat = near ? fur : '#37343d';
    const arm = `M${rootX} ${rootY} Q${fore ? midX : midX + 25 * yaw} ${midY} ${wristX} ${wristY} L${footX - yaw * 9} ${footY - 8}`;
    const upper = `M${rootX} ${rootY} L${midX} ${midY}`;
    const width = fore ? 36 : 38;
    const angle = .5 * fold * cos(swing * PI) * yaw;
    for (const edge of [3, 0]) {
      const paint = edge ? ink : coat;
      line(arm, paint, width + edge * 2);
      if (!fore) line(upper, paint, 54 + edge * 2);
      ellipse(footX, footY, 27 + edge, 16 + edge, paint, angle);
    }
    if (near) {
      c.save();
      c.translate(footX, footY);
      c.rotate(angle);
      c.scale(yaw < 0 ? -1 : 1, 1);
      line('M6 8 L6 14 M15 6 L15 11', '#514b56', 2.5);
      c.restore();
    }
  }

  // The tail lags the pelvis and sweeps around the outside of a turn.
  const lag = course(t - .08), tip = course(t - .16);
  const tailX = hip - 164 * tip.yaw - 119 * tip.front;
  const tailY = pelvisY - 77 + 16 * sin(t * 5.3 - 1) + 8 * cos(beat - 1);
  const tail = `M${hip} ${pelvisY}
    C${hip - 90 * yaw} ${pelvisY - 12}
     ${hip - 104 * lag.yaw - 110 * lag.front} ${pelvisY - 109}
     ${tailX} ${tailY}
     q${-22 * tip.yaw} 11 ${-17 * tip.yaw} 28`;
  line(tail, ink, 34);
  line(tail, fur, 28);

  leg(false, false);
  leg(true, false);
  // The hindquarters and shoulders extend out of phase as the back flexes.
  const direction = yaw < 0 ? -1 : 1;
  const h = hip * direction, s = shoulder * direction;
  c.save();
  c.scale(direction, 1);
  path(`M${h - 73} ${pelvisY + 7}
        C${h - 75} ${pelvisY - 76} ${h - 3} ${pelvisY - 103} 0 ${pelvisY - 85 - 7 * sin(beat)}
        C${s + 26} ${pelvisY - 73} ${s + 78} ${shoulderY - 67} ${s + 75} ${shoulderY + 3}
        C${s + 75} ${shoulderY + 90} ${s + 2} ${shoulderY + 81} 0 ${shoulderY + 66}
        C${h - 12} ${pelvisY + 51} ${h - 72} ${pelvisY + 90} ${h - 73} ${pelvisY + 7}Z`,
    fur, ink, 4);
  c.restore();
  leg(false, true);
  ellipse(-81 * yaw - 45 * front, pelvisY + 11, 39, 40, fur);
  leg(true, true);
  // Blend the near shoulder into the chest.
  ellipse(shoulder - 45 * front, shoulderY + 10, 30, 27, fur);

  const look = course(t + .045);
  const headX = shoulder + 57 * look.yaw;
  const headY = -232 - rise * .68 - front * 11;
  const neckY = headY + 100;
  const neckX = headX - 15 * yaw;
  drawBow(shoulder - 61 * yaw, shoulderY - 55, .61, -.38 * yaw + .09 * sin(beat - .8));
  line(`M${neckX - 67} ${neckY - 26} Q${neckX} ${neckY + 27} ${neckX + 67} ${neckY - 26}`, '#cf243a', 12);
  const blink = Math.max(0, 1 - abs(t % 3.8 - 1.65) / .09);
  drawHead({
    x: headX, y: headY, scale: .765, tilt: yaw * (.044 + .03 * sin(beat)),
    face: 'run', yaw: look.yaw, time: t, blink, lookX: course(t + .13).yaw,
    ear: yaw * (.24 + .15 * sin(beat - .45))
  });
  drawBell(neckX, neckY - 1, .76, yaw * (.21 + .26 * sin(beat - .8)));
  c.restore();
}
