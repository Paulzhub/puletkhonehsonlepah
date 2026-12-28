/* The family page between occasions: short messages, the lamps in the valley and the golden lantern. */
{
const $ = id => document.getElementById(id);
const { hooks, D, reduced } = App;

/* ---------- a short message in the middle of the screen ---------- */
let cheerTimer;
App.cheer = (title, text = '', ms = 6000) => {
  const c = $('cheer'); clearTimeout(cheerTimer);
  App.say(text ? `${title}. ${text}` : title); c.children[0].textContent = title; c.children[1].textContent = text;
  gsap.fromTo(c, { y: 24 }, { y: 0, autoAlpha: 1, duration: D(.7), ease: 'power3.out', overwrite: true });
  cheerTimer = setTimeout(hideCheer, ms);
};
function hideCheer() { clearTimeout(cheerTimer); gsap.to($('cheer'), { autoAlpha: 0, y: -14, duration: D(.6), overwrite: true }); }

/* ---------- the lamps of home are always lit ---------- */
const lamps = setInterval(() => {
  if (!App.ready) return;
  clearInterval(lamps); if (!App.scene) return;
  const { uValley, uStar } = App.scene.U;
  gsap.to(uValley, { value: 1, duration: D(4), ease: 'power1.inOut' }); gsap.to(uStar, { value: .55, duration: D(2.5), ease: 'power1.inOut' });
}, 200);

/* ---------- the golden lantern ---------- */
hooks.secret.push(() => {
  App.fanfare(); const s = App.scene;
  if (!App.resting()) gsap.timeline().to(s.U.uFlash, { value: 1, duration: .5 }).to(s.U.uFlash, { value: 0, duration: 2.2 });
  $('gold-text').textContent = window.SITE.goldenMessage;
  setTimeout(() => { if (!document.querySelector('dialog[open]')) $('gold').showModal(); }, reduced() ? 0 : 900);
});
}
