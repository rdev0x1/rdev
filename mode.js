(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try { choice = localStorage.getItem('rdev-mode'); } catch {}
  function apply() {
    const mode = choice || (system.matches ? 'dark' : 'light');
    document.documentElement.dataset.mode = mode;
    document.querySelector('.utterances-frame')?.contentWindow.postMessage({
      type: 'set-theme', theme: 'github-' + mode
    }, 'https://utteranc.es');
    document.getElementById('mode')?.setAttribute('aria-pressed', mode === 'dark');
  }
  apply();
  document.addEventListener('load', event => {
    if (event.target.matches?.('.utterances-frame')) apply();
  }, true);
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('mode');
    button.hidden = false;
    apply();
    button.onclick = () => {
      choice = document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark';
      apply();
      try { localStorage.setItem('rdev-mode', choice); } catch {}
    };
  });
})();
