// Side → belly up → other side. The shoulders start the roll and the hips follow.
const drawRoll = (() => {
  const tau = Math.PI * 2;
  const ink = '#17161b';
  const fur = '#252328';
  const lerp = (a, b, f) => a + (b - a) * f;
  function ease(a, b, v) {
    const f = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return f * f * (3 - 2 * f);
  }

  // A short preparatory tuck, two little kicks, then a slower recovery.
  function phase(t) {
    t = (t + 6.4) % 6.4;
    return -.29 - .045 * Math.sin(Math.PI * ease(0, .51, t))
      + .73 * ease(.34, 1.36, t) + .07 * Math.sin(Math.PI * ease(1.4, 2.16, t))
      + .63 * ease(2.2, 3.29, t) - .08 * ease(3.29, 3.64, t)
      - .62 * ease(3.96, 4.92, t) + .09 * ease(4.92, 5.25, t)
      - .75 * ease(5.34, 6.15, t);
  }

  // Each point has a pose for resting, showing the paw pads, reaching up
  // and folding away. Smooth interpolation keeps the toes out of the floor.
  function point(r, rest, open, up, away) {
    const a = r < 0 ? rest : r < .5 ? open : up;
    const b = r < 0 ? open : r < .5 ? up : away;
    const f = r < 0 ? ease(-.3, 0, r) : r < .5 ? ease(0, .5, r) : ease(.5, .96, r);
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  }

  function paw(x, y, size, angle, pads, far) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    const coat = far ? '#201e24' : '#302d33';
    path('M-27 2 C-32 -14 -20 -27 -10 -26 Q-1 -33 9 -26 C23 -26 31 -11 27 5 C25 24 17 29 1 29 Q-25 30 -27 2Z', coat, ink, 3);
    if (pads > 0) {
      c.save();
      c.globalAlpha *= pads;
      c.scale(1, .42 + .58 * pads);
      const pink = far ? '#ce8591' : '#f0a5ad';
      path('M-13 9 Q-14 4 -7 1 Q0 -8 7 1 Q15 4 13 11 Q11 18 0 15 Q-12 19 -13 9Z', pink);
      ellipse(-14, -8, 4.3, 5.5, pink, -.46);
      ellipse(0, -14, 4.7, 5.7, pink);
      ellipse(14, -8, 4.3, 5.5, pink, .46);
      c.restore();
    }
    c.restore();
  }

  function leg(hip, end, bend, size, angle, pads, far) {
    const [x, y] = hip;
    const [u, v] = end;
    const d = `M${x} ${y} Q${(x+u)/2+bend} ${(y+v)/2-18} ${u} ${v}`;
    const coat = far ? '#201e24' : '#302d33';
    line(d, ink, 50 * size);
    line(d, coat, 44 * size);
    ellipse(x, y, 24 * size, 24 * size, coat);
    paw(u, v, size, angle, pads, far);
  }

  function feet(r, hind, far, kick, bob) {
    const base = hind ? 600 : 478;
    const root = point(r, [base, 674], [base, far ? 575 : 683],
      [base + (far ? -12 : 13), far ? 578 : 606], [base, 630]);
    let end;
    if (hind) {
      end = far
        ? point(r, [562, 727], [572, 534], [558, 475], [553, 605])
        : point(r, [568, 727], [552, 681], [584, 526], [585, 630]);
      end[0] += kick * (far ? 19 : 53);
      end[1] -= kick * (far ? 47 : 76);
    } else {
      end = far
        ? point(r, [254, 733], [390, 540], [410, 498], [400, 591])
        : point(r, [358, 734], [457, 652], [496, 527], [469, 613]);
      end[0] -= 18 * bob;
      end[1] -= 38 * bob;
    }
    const pads = ease(-.25, .07, r) * (1 - ease(.42, .64, r));
    const angle = hind ? -.78 + 1.13 * kick : -.52 + .9 * bob;
    const size = (hind ? 1.16 : .96) * (far ? .94 : 1);
    if (hind && !far) {
      ellipse(root[0] + 4, root[1] - 9, 54, 61, ink, .6);
      ellipse(root[0] + 4, root[1] - 9, 51, 58, '#302d33', .6);
    }
    leg(root, end, hind ? -37 : 40, size, angle, pads, far);
  }

  function tail(t, r) {
    const sway = 14 * Math.sin(2 * t - .4) - 36 * r;
    const tip = 696 + sway + 14 * Math.sin(3 * t);
    const d = `M612 678 C670 702 678 748 746 745 C829 743 ${818 + sway * .6} ${tip - 37} ${777 + sway * .4} ${tip}`;
    line(d, ink, 34);
    line(d, '#27252a', 27);
  }

  function body(r, hip) {
    const shoulders = 555 - 25 * Math.sin(Math.PI * r);
    const spine = 539 - 18 * Math.sin(Math.PI * hip);
    const haunch = 678 + 12 * hip;
    const coat = c.createLinearGradient(0, 510, 10, 765);
    coat.addColorStop(0, '#302d32');
    coat.addColorStop(1, '#1c1a1f');
    path(`M351 626 C361 ${shoulders} 404 ${shoulders} 459 ${shoulders}
      C512 ${shoulders} 518 ${spine} 578 ${spine}
      C${haunch+19} ${spine} ${haunch+46} 740 595 754
      Q526 767 416 756 C336 749 327 673 351 626Z`, coat, ink, 4);
    // The soft belly turns out of view before the ribbon becomes visible.
    const visible = 1 - ease(.3, .6, hip);
    if (visible) {
      c.save();
      c.globalAlpha *= visible * .58;
      ellipse(533, 648 - 119 * hip, 87, 68 * visible, '#3a353d', -.2);
      c.restore();
    }
    line(`M409 ${shoulders+6} Q476 612 433 753`, '#a91a30', 11);
    if (r < .57) {
      const f = ease(-.3, .53, r);
      const u = .46 - .36 * f;
      const x = (1-u)**2*409 + 2*u*(1-u)*476 + u**2*433;
      const y = (1-u)**2*(shoulders+6) + 2*u*(1-u)*612 + u**2*753;
      drawBell(x, y, .83 * (1 - ease(.45, .57, r)), -.37 - f * 1.15);
    }
  }

  // When the head leans onto an ear, the contact point moves from the
  // cheek to that ear. A smooth support curve keeps it resting on the floor.
  function rollingHead(t, r) {
    const up = ease(-.3, .49, r);
    const away = ease(.5, .98, r);
    const tilt = -.16 - 2.79 * up + 2 * away + .034 * Math.sin(t*4);
    const scale = .83;
    const support = [[0,130],[-50,127],[-94,118],[-132,101],[-155,78],
      [-169,49],[-173,19],[-170,-11],[-157,-56],[-158,-107],
      [-153,-139],[-146,-150],[-136,-154]];
    const contact = Math.max(...support.map(([x,y]) => x*Math.sin(tilt)+y*Math.cos(tilt)));
    drawHead({
      x: 293 - up * 5 + away * 14, y: 756 - scale * contact,
      scale, tilt, face: 'roll', yaw: .18 - .21 * up, time: t,
      ear: Math.sin(t*9) * ease(.57, 1, r) ** 3 * .27,
      turn: ease(.43, .95, r)
    });
  }

  return function drawRoll(time) {
    const t = time % 6.4;
    const a = t * tau / 6.4;
    const r = phase(t);
    const hip = phase(t - .17);
    const lift = ease(-.06, .42, hip) * (1 - ease(.5, .83, hip));
    const curl = ease(0, .32, r) * (1 - ease(.53, .82, r));
    const kick = shift => lift * (.5 + .5 * Math.sin(9 * a + shift)) ** 2;
    const bob = shift => curl * (.5 + .5 * Math.cos(6 * a + shift));

    c.save();
    c.translate(12 * Math.sin(2 * a), -33 * ease(-.29, 1, hip));
    ellipse(455, 759, 297, 16, '#70333a17');
    ellipse(431, 757, 227, 10, '#47283915');
    tail(a, hip);
    feet(r, false, true, 0, bob(0));
    feet(hip, true, true, kick(Math.PI), 0);
    feet(r, false, false, 0, bob(2));
    feet(hip, true, false, kick(0), 0);
    body(r, hip);
    c.save();
    c.globalAlpha *= 1 - ease(.49, .69, hip);
    feet(hip, true, false, kick(0), 0);
    c.restore();
    rollingHead(a, phase(t + .09));
    c.save();
    c.globalAlpha *= 1 - ease(.49, .67, r);
    feet(r, false, false, 0, bob(2));
    c.restore();
    const ribbon = ease(.53, .94, r);
    if (ribbon > 0) {
      drawBow(429, 735 - 88 * ribbon, .91 * ribbon, -1.39 + .07 * Math.sin(4*a));
    }
    c.restore();
  };
})();
