// Change the balloon messages here (one for each balloon)
const messages = [
  "Your smile is my favourite notification.",
  "Talking to you is the best part of my day.",
  "Far away on the map, never far from my mind.",
  "You make ordinary days feel nice.",
  "I am proud of you, Disha ji."
];

const $ = id => document.getElementById(id);
const scene = $("scene"), rig = $("rig"), go = $("go");
const colors = ["#f27ba0", "#ffb347", "#a98be0", "#63c2b4", "#ee6f6f"];
const spots = [[8, 190], [216, 190], [58, 125], [166, 125], [112, 200]]; // left, top
const hand = [90, 347];
let popped = 0, audio;

function fit() {
  rig.style.setProperty("--s", Math.min(1.15, innerWidth / 320, innerHeight * 0.7 / 500));
}
addEventListener("resize", fit);
fit();

function say(title, sub) {
  $("title").textContent = title;
  $("sub").textContent = sub;
  $("sub").classList.remove("pop-in");
  void $("sub").offsetWidth; // restart the animation
  $("sub").classList.add("pop-in");
}

function setup() {
  popped = 0;
  rig.className = "floating";
  $("balloons").innerHTML = $("strings").innerHTML = "";
  spots.forEach(([x, y], i) => {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    [["x1", hand[0]], ["y1", hand[1]], ["x2", x + 38], ["y2", y + 98]]
      .forEach(([k, v]) => line.setAttribute(k, v));
    $("strings").appendChild(line);

    const b = document.createElement("button");
    b.className = "balloon";
    b.setAttribute("aria-label", "Pop balloon " + (i + 1));
    Object.assign(b.style, { left: x + "px", top: y + "px", animationDelay: -i * 0.5 + "s" });
    b.style.setProperty("--c", colors[i]);
    b.addEventListener("click", () => pop(b, line));
    $("balloons").appendChild(b);
  });
}

go.addEventListener("click", () => {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  go.hidden = true;
  rig.getAnimations().forEach(a => a.cancel());
  $("guy").getAnimations().forEach(a => a.cancel());
  $("guy").style.visibility = "";
  setup();
  say("Look up!", "Someone is floating down...");
  rig.animate([{ translate: "0 -110vh" }, { translate: "0 -90px" }],
    { duration: 3200, easing: "ease-out", fill: "forwards" })
    .finished.then(() => say("Special delivery", "Tap the Balloon and pop it, Disha ji."));
});

function pop(balloon, line) {
  const r = balloon.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, balloon.style.getPropertyValue("--c"), 16);
  balloon.remove();
  line.remove();
  tone(500 + popped * 90, 120, 0.12);

  const message = messages[popped++];
  const left = messages.length - popped;
  say(left ? left + " more to go" : "Uh oh... that was the last one!", message);

  // fewer balloons, so he sinks a little each time
  const y = -90 + popped * 8;
  rig.animate([{ translate: "0 " + y + "px" }], { duration: 500, easing: "ease-out", fill: "forwards" });
  if (!left) setTimeout(fall, 1500);
}

async function fall() {
  rig.className = "";
  say("Wh-whoaaa!", "");
  tone(700, 150, 0.5);
  await rig.animate([{ translate: "0 -50px" }, { translate: "0 0" }],
    { duration: 450, easing: "cubic-bezier(.6,-0.6,.9,.5)", fill: "forwards" }).finished;

  rig.className = "landed";
  scene.classList.add("shake");
  setTimeout(() => scene.classList.remove("shake"), 500);
  const feet = $("guy").getBoundingClientRect();
  burst(feet.left + feet.width / 2, feet.bottom - 10, "#e3c99a", 20);
  await wait(600);
  await fetchBouquet();
}

const wait = ms => new Promise(r => setTimeout(r, ms));

async function fetchBouquet() {
  const guy = $("guy");
  const near = "translateY(0) scale(1)", far = "translateY(-50px) scale(.08)";
  const run = (from, to, ms) => guy.animate(
    [{ transform: from }, { transform: to }],
    { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished;

  // runs away (we see his back)
  rig.className = "run away";
  say("Wait here, madam!", "I will be right back.");
  await run(near, far, 1900);
  guy.style.visibility = "hidden";
  await wait(1200);

  // runs back with the orchids
  guy.style.visibility = "";
  rig.className = "run carry";
  say("Coming, coming...", "It is a little heavy!");
  await run(far, "translateY(-50px) scale(1.12)", 2800);

  rig.className = "carry landed";
  say("Good morning!", "A bouquet for my madam.");
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, f, 0.9), i * 150));
  for (let i = 0; i < 10; i++) {
    setTimeout(() => burst(innerWidth * Math.random(), innerHeight * (0.2 + Math.random() * 0.4), i % 2 ? "#d97bd0" : "#f7a8c1", 14), i * 220);
  }
  go.textContent = "once more";
  go.hidden = false;
}

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const bit = document.createElement("i");
    const angle = i / count * Math.PI * 2, far = 40 + Math.random() * 60;
    bit.className = "bit";
    Object.assign(bit.style, { left: x + "px", top: y + "px", background: color });
    bit.style.setProperty("--x", Math.cos(angle) * far + "px");
    bit.style.setProperty("--y", Math.sin(angle) * far + "px");
    bit.addEventListener("animationend", () => bit.remove());
    scene.appendChild(bit);
  }
}

function tone(from, to, seconds) {
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + seconds);
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  o.connect(g).connect(audio.destination);
  o.start(t);
  o.stop(t + seconds);
}

function drawBouquet() {
  const petal = (angle, rx, ry, fill) =>
    `<ellipse cx="0" cy="${-ry * .85}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#fff" stroke-opacity=".7" transform="rotate(${angle})"/>`;
  const orchid = ([x, y, size, turn, c]) => {
    const [main, side, lip] = [["#d46fc8", "#e59add", "#8e2380"], ["#f6e9fb", "#fff", "#b43a9e"], ["#a66bd6", "#c49ae8", "#5f2a8f"]][c];
    return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">
      ${[0, 128, 232].map(a => petal(a, 10, 18, main)).join("")}
      ${[72, 288].map(a => petal(a, 17, 18, side)).join("")}
      <path d="M0 2 C-16 6 -12 24 -3 19 L0 27 L3 19 C12 24 16 6 0 2Z" fill="${lip}"/>
      <circle r="5" fill="#ffd54f"/></g>`;
  };
  const flowers = [
    [150, 40, 1.15, 0, 0], [98, 52, 1.05, -18, 1], [204, 52, 1.05, 18, 2],
    [56, 88, 1, -30, 2], [246, 88, 1, 30, 1], [125, 90, 1.1, -8, 2], [180, 92, 1.1, 10, 1],
    [88, 128, 1.05, -22, 0], [215, 130, 1.05, 22, 0], [150, 132, 1.25, 0, 0],
    [55, 138, .8, -40, 1], [248, 140, .8, 40, 2], [122, 170, .95, -12, 1], [180, 170, .95, 12, 2]
  ];
  const leaves = [-70, -48, -25, 0, 25, 48, 70]
    .map(a => `<path d="M150 200 Q115 110 150 15 Q185 110 150 200Z" fill="${a % 2 ? "#5d9961" : "#74ae72"}" transform="rotate(${a} 150 200)"/>`).join("");
  $("bouquet").innerHTML = leaves + flowers.map(orchid).join("") + `
    <path d="M45 150 Q150 215 255 150 L175 285 L125 285Z" fill="#f9dfe8"/>
    <path d="M45 150 Q120 195 160 285 L125 285Z" fill="#f3c6d8"/>
    <path d="M150 228 C105 200 100 255 150 235 C200 255 195 200 150 228 M146 235 L128 278 M154 235 L172 278" fill="none" stroke="#c2447a" stroke-width="7" stroke-linecap="round"/>
    <circle cx="150" cy="231" r="8" fill="#c2447a"/>
    <circle cx="98" cy="222" r="14" fill="#f2c29b"/><circle cx="202" cy="222" r="14" fill="#f2c29b"/>`;
}
drawBouquet();
