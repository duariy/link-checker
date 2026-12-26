// The rules. checkLink() takes one link and returns a list of reasons to be wary of it.
// An empty list means no rule matched. It does not prove the link is safe.

// Names that scammers often copy. Add more here.
const BRANDS = ['paypal', 'google', 'amazon', 'microsoft', 'apple', 'netflix', 'facebook',
  'instagram', 'linkedin', 'whatsapp', 'dropbox', 'scotiabank', 'interac'];

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'ow.ly', 'cutt.ly',
  'rebrand.ly', 'rb.gy', 'shorturl.at'];

// Only link text ending in one of these is treated as a web address,
// so that text like "Node.js" is left alone.
const COMMON_ENDINGS = ['com', 'org', 'net', 'ca', 'co', 'io', 'gov', 'edu', 'uk', 'info', 'app', 'dev'];

const SENSITIVE_WORDS = /login|log-in|signin|sign-in|password|verify|account|banking/i;

// "www.shop.example.com" -> "example.com", the part somebody had to register.
// Simplified: it knows endings like .co.uk, but not every ending in the world.
function mainDomain(host) {
  const parts = host.split('.');
  const twoPartEnding = parts.length > 2 && parts.at(-1).length === 2 &&
    ['co', 'com', 'org', 'net', 'gov', 'ac', 'edu'].includes(parts.at(-2));
  return parts.slice(twoPartEnding ? -3 : -2).join('.');
}

// Characters that look alike become the same character: "paypa1" and "paypal" end up equal.
function simplifyLookalikes(name) {
  return name.replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/[1i|]/g, 'l')
    .replace(/0/g, 'o').replace(/3/g, 'e').replace(/5/g, 's');
}

// True if one added, missing or changed letter turns a into b.
function oneLetterApart(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) ||
    a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
}

// If the link text is itself a web address, return its host. Otherwise return null.
function hostInText(text) {
  const match = text.trim().match(/^(https?:\/\/)?((?:[a-z0-9-]+\.)+([a-z]{2,}))(?:[/:?#]\S*)?$/i);
  if (!match) return null;
  const [, scheme, host, ending] = match;
  const isAddress = scheme || /^www\./i.test(host) || COMMON_ENDINGS.includes(ending.toLowerCase());
  return isAddress ? host.toLowerCase() : null;
}

function checkLink({ href, text = '' }) {
  let url;
  try { url = new URL(href); } catch { return []; }
  if (!['http:', 'https:'].includes(url.protocol)) return [];

  const reasons = [];
  const add = (level, why) => reasons.push({ level, why });

  const host = url.hostname.replace(/\.$/, '');
  const domain = mainDomain(host);
  const name = domain.split('.')[0]; // "paypal" in "paypal.com"
  const isNumber = /^[\d.]+$/.test(host) || host.startsWith('[');

  if (isNumber) {
    add('high', 'It goes to a raw number address instead of a named site. Real companies rarely do this.');
  }

  if (url.username) {
    add('high', `Everything before the @ is a decoy. The link really goes to ${host}.`);
  }

  const shown = hostInText(text);
  if (shown && mainDomain(shown) !== domain) {
    add('high', `The text says ${shown}, but the link goes to ${host}.`);
  }

  if (host.split('.').some(part => part.startsWith('xn--'))) {
    add('medium', 'The address uses special letters that can imitate ordinary ones. Some non-English sites do this honestly.');
  }

  if (!isNumber && !BRANDS.includes(name)) {
    const copied = BRANDS.find(b => simplifyLookalikes(b) === simplifyLookalikes(name));
    const typo = BRANDS.find(b => b.length >= 7 && oneLetterApart(b, name));
    const inFront = BRANDS.find(b => `.${host}`.includes(`.${b}.com.`));
    const added = BRANDS.find(b => name.split('-').includes(b));

    if (copied) add('high', `"${name}" is made to look like "${copied}" using similar characters.`);
    else if (typo) add('medium', `"${name}" is one letter away from "${typo}".`);
    if (inFront) add('high', `It starts with ${inFront}.com, but the site is really ${domain}.`);
    else if (added) add('medium', `It uses the name "${added}", but ${domain} may not belong to them.`);
  }

  if (SHORTENERS.includes(host.replace(/^www\./, ''))) {
    add('medium', 'It is a shortened link, so you cannot see where it ends up.');
  }

  if (url.protocol === 'http:' && SENSITIVE_WORDS.test(url.pathname + url.search)) {
    add('medium', 'It looks like a sign-in or account page, but the connection is not encrypted (http, not https).');
  }

  return reasons;
}
