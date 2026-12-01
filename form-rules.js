// NOVA PICTURES — rules that refuse fake contact details (Book a demo).
// The SAME block is copied into the Google Apps Script (google-apps-script.gs, between <nova-rules> markers),
// so the site and the server always agree. Change both together.
// <nova-rules>
var NOVA_RULES = (function () {
  var PLACEHOLDER_WORDS = ['test', 'testing', 'fake', 'faux', 'asdf', 'qwerty', 'azerty', 'xxx', 'xxxx', 'aaa', 'abc', 'abcd',
    'nom', 'prenom', 'prénom', 'name', 'firstname', 'lastname', 'anonymous', 'anonyme', 'none', 'null', 'undefined',
    'toto', 'tata', 'titi', 'foo', 'blabla', 'lol', 'votre nom', 'your name', 'اسم', 'تجربة'];
  var DISPOSABLE = ['mailinator.com', 'yopmail.com', 'yopmail.fr', 'yopmail.net', 'tempmail.com', 'temp-mail.org', 'temp-mail.io',
    '10minutemail.com', '10minutemail.net', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'sharklasers.com',
    'trashmail.com', 'trashmail.de', 'getnada.com', 'nada.email', 'dispostable.com', 'maildrop.cc', 'throwawaymail.com',
    'fakeinbox.com', 'mailnesia.com', 'emailondeck.com', 'mohmal.com', 'mintemail.com', 'tempr.email', 'discard.email',
    'spambox.us', 'mailcatch.com', 'moakt.com', 'tempail.com', 'burnermail.io', 'mytemp.email', 'emailfake.com', 'fakemail.net',
    'example.com', 'example.org', 'example.net', 'test.com', 'test.tn', 'domain.com', 'email.test'];
  var TYPOS = {'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.con': 'gmail.com',
    'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmail.om': 'gmail.com',
    'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmail.con': 'hotmail.com',
    'yaho.com': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com',
    'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'outloo.com': 'outlook.com', 'icloud.co': 'icloud.com'};
  var LOCAL_PLACEHOLDERS = ['test', 'testing', 'fake', 'asdf', 'qwerty', 'azerty', 'xxx', 'aaa', 'abc', 'example', 'exemple',
    'vous', 'you', 'noreply', 'no-reply'];
  var LETTER = /[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ؀-ۿ]/g;

  function squash(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function oneChar(s) { var t = s.toLowerCase().replace(/[\s.'’-]/g, ''); return t.length > 1 && /^(.)\1+$/.test(t); }
  function placeholder(s) { var t = s.toLowerCase().replace(/[.'’-]/g, '').trim(); return PLACEHOLDER_WORDS.indexOf(t) >= 0; }

  // Full name: two words or more, letters only (Latin with accents or Arabic), no digits, no placeholder.
  function name(raw) {
    var s = squash(raw);
    if (!s) return 'required';
    if (s.length < 3 || s.length > 80) return 'name_length';
    if (/[0-9٠-٩۰-۹@#$%^&*_=+<>{}\[\]|\\/:;!?"]/.test(s)) return 'name_chars';
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ؀-ۿ .'’-]+$/.test(s)) return 'name_chars';
    var words = s.split(' ').filter(function (w) { return (w.match(LETTER) || []).length >= 2; });
    if (words.length < 2) return 'name_full';
    if (oneChar(s) || placeholder(s) || words.some(function (w) { return oneChar(w) || placeholder(w); })) return 'name_fake';
    return '';
  }

  // Email: real-looking address, no throw-away or example domain, common typos caught.
  function email(raw, optional) {
    var s = squash(raw).toLowerCase();
    if (!s) return optional ? '' : 'required';
    if (s.length > 120) return 'email_format';
    var m = /^([a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?)@((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24})$/.exec(s);
    if (!m || /\.\./.test(s)) return 'email_format';
    var local = m[1], domain = m[2];
    if (TYPOS[domain]) return 'email_typo:' + local + '@' + TYPOS[domain];
    if (DISPOSABLE.indexOf(domain) >= 0) return 'email_fake';
    if (LOCAL_PLACEHOLDERS.indexOf(local) >= 0 || oneChar(local)) return 'email_fake';
    return '';
  }

  // Phone → "+216XXXXXXXX" (Tunisia, 8 digits starting with 2,3,4,5,7 or 9) or an international "+XXXXXXXX".
  function phone(raw) {
    var s = String(raw == null ? '' : raw).trim().replace(/^'/, '').replace(/[\s().\/-]/g, '');
    if (!s) return {error: 'required'};
    if (/^00/.test(s)) s = '+' + s.slice(2);
    var full;
    if (/^\d{8}$/.test(s)) full = '+216' + s;
    else if (/^216\d{8}$/.test(s)) full = '+' + s;
    else if (/^\+\d{8,15}$/.test(s)) full = s;
    else return {error: 'phone_format'};
    var national = full.indexOf('+216') === 0 ? full.slice(4) : full.slice(-9);
    if (full.indexOf('+216') === 0 && (national.length !== 8 || !/^[234579]/.test(national))) return {error: 'phone_format'};
    if (/^(\d)\1+$/.test(national) || /^(\d)\1{7}$/.test(full.slice(-8))) return {error: 'phone_fake'};
    if ('0123456789012345678'.indexOf(national) >= 0 || '9876543210987654321'.indexOf(national) >= 0) return {error: 'phone_fake'};
    return {error: '', value: full};
  }

  // Brand / business name (optional): no placeholder, not one repeated character.
  function business(raw) {
    var s = squash(raw);
    if (!s) return '';
    if (s.length < 2 || s.length > 80) return 'business_length';
    if (oneChar(s) || placeholder(s)) return 'business_fake';
    return '';
  }

  // Social link (optional): a real http(s) address.
  function social(raw) {
    var s = squash(raw);
    if (!s) return '';
    return /^https?:\/\/[^\s/@]+\.[a-z]{2,24}(?:[/?#][^\s]*)?$/i.test(s) && s.length <= 200 ? '' : 'social_format';
  }

  // Meeting slot: every day, 09:00 → 22:00 every 30 min, not in the past (Tunis time), within one year.
  function meeting(day, time, nowTunis) {
    var d = String(day || '').trim(), t = String(time || '').trim().replace(/ Africa\/Tunis$/, '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !/^\d{2}:\d{2}$/.test(t)) return 'meeting_format';
    var h = +t.slice(0, 2), mi = +t.slice(3, 5);
    if (h < 9 || h > 22 || (mi !== 0 && mi !== 30) || (h === 22 && mi !== 0)) return 'meeting_hours';
    var slot = d + ' ' + t;
    if (nowTunis && slot <= nowTunis) return 'meeting_past';
    if (nowTunis) {
      var y = +nowTunis.slice(0, 4) + 1, limit = y + nowTunis.slice(4, 10);
      if (d > limit) return 'meeting_far';
    }
    return '';
  }

  return {name: name, email: email, phone: phone, business: business, social: social, meeting: meeting};
})();
// </nova-rules>
if (typeof window !== 'undefined') window.NOVA_RULES = NOVA_RULES;
if (typeof module !== 'undefined') module.exports = NOVA_RULES;
