/* The song behind the page: `music` in config.js is its YouTube address. It is off until someone asks for it, because phones only allow sound after a tap.
   YouTube's rules for using its videos: its own player, in view and at least 200 pixels each way, nothing on top of it, and no copy of the sound.
   So the song rests while another page, a message box or the walkthrough is in front, and goes on afterwards. Nothing comes from YouTube before the tap. */
{
const $ = id => document.getElementById(id), body = document.body, b = $('tune'), box = $('tune-box');
const id = (window.SITE.music || '').match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1], FROM = 'https://www.youtube-nocookie.com';
let player = null, resting = false;
const tell = func => player.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), FROM);
const covered = () => App.view !== 'home' || document.hidden || App.touring || !!document.querySelector('dialog[open]');
function check() { if (player && covered() !== resting) { resting = !resting; tell(resting ? 'pauseVideo' : 'playVideo'); } }
function set(on) {
  if (on && !navigator.onLine) return App.cheer('No internet', 'The music needs a connection.', 3500);
  player?.remove(); player = null; resting = false;
  if (on) {
    player = document.createElement('iframe'); player.title = 'Music, from YouTube';
    player.allow = 'autoplay; encrypted-media';
    player.referrerPolicy = 'strict-origin-when-cross-origin';   // the page itself sends none, and YouTube then refuses to play
    player.src = `${FROM}/embed/${id}?` + new URLSearchParams({ autoplay: 1, playsinline: 1, loop: 1, playlist: id, rel: 0, enablejsapi: 1, origin: location.origin });
    box.append(player);
  }
  box.hidden = !on; $('slot').classList.toggle('tuned', on);
  b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Stop the music' : 'Play music');
  dispatchEvent(new Event('resize'));                  // the cross makes room for the player
}
b.hidden = !id;
b.onclick = () => set(!player);
App.hooks.open.push(() => setTimeout(check));
document.addEventListener('visibilitychange', check);
new MutationObserver(check).observe(body, { subtree: true, attributes: true, attributeFilter: ['open', 'class'] });
}
