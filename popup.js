// Runs when you click the extension: collect the page's links, check them, show the risky ones.

// Chrome runs this function inside the web page, so it cannot use anything outside itself.
function collectLinks() {
  return [...document.links].map(a => ({
    href: a.href,
    text: (a.innerText || a.textContent || '').trim(),
  }));
}

// textContent, never innerHTML: words from a web page must not be able to run as code here.
function element(tag, className, text = '') {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

const shorten = (text, max) => text.length > max ? text.slice(0, max) + '…' : text;

function showResults(links) {
  const unique = [...new Map(links.map(l => [l.href + '\n' + l.text, l])).values()];
  const risky = unique
    .map(link => ({ ...link, reasons: checkLink(link) }))
    .filter(link => link.reasons.length)
    .map(link => ({ ...link, high: link.reasons.some(r => r.level === 'high') }))
    .sort((a, b) => b.high - a.high);

  const total = `${unique.length} ${unique.length === 1 ? 'link' : 'links'}`;
  document.getElementById('summary').textContent = !unique.length ? 'There are no links on this page.'
    : risky.length ? `${risky.length} of ${total} to watch out for.`
    : `Checked ${total}. No warning signs found.`;

  for (const link of risky) {
    const item = element('li', link.high ? 'link high' : 'link');
    const why = element('ul', '');
    why.append(...link.reasons.map(r => element('li', '', r.why)));
    item.append(
      element('div', 'level', link.high ? 'Risky' : 'Be careful'),
      element('p', 'text', link.text ? `“${shorten(link.text, 80)}”` : '(a link with no text)'),
      element('p', 'address', shorten(link.href, 120)),
      why,
    );
    document.getElementById('results').append(item);
  }
}

async function start() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectLinks,
    });
    showResults(result);
  } catch (error) {
    console.error(error);
    document.getElementById('summary').textContent =
      'This page can’t be checked. Chrome blocks extensions on its own pages and the Web Store, and on local files unless you allow it.';
  }
}

start();
