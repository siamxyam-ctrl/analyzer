// Lightweight, fast Porter Stemmer implementation for deterministic word normalization

const step2list: { [key: string]: string } = {
  "ational": "ate",
  "tional": "tion",
  "enci": "ence",
  "anci": "ance",
  "izer": "ize",
  "bli": "ble",
  "alli": "al",
  "entli": "ent",
  "eli": "e",
  "ousli": "ous",
  "ization": "ize",
  "ation": "ate",
  "ator": "ate",
  "alism": "al",
  "iveness": "ive",
  "fulness": "ful",
  "ousness": "ous",
  "aliti": "al",
  "iviti": "ive",
  "biliti": "ble",
  "logi": "log"
};

const step3list: { [key: string]: string } = {
  "icate": "ic",
  "ative": "",
  "alize": "al",
  "iciti": "ic",
  "ical": "ic",
  "ful": "",
  "ness": ""
};

const c = "[^aeiou]";          // consonant
const v = "[aeiouy]";          // vowel
const C = c + "[^aeiouy]*";    // consonant sequence
const V = v + "[aeiou]*";      // vowel sequence

const mgr0 = "^(" + C + ")?" + V + C;               // [C]VC... is m>0
const meq1 = "^(" + C + ")?" + V + C + "(" + V + ")?$";  // [C]VC[V] is m=1
const mgr1 = "^(" + C + ")?" + V + C + V + C;       // [C]VCVC... is m>1
const s_v = "^(" + C + ")?" + v;                   // vowel in stem

export function stemWord(w: string): string {
  let stem: string;
  let suffix: string;
  let firstch: string;
  let orig = w;

  if (w.length < 3) return w;

  firstch = w.substring(0, 1);
  if (firstch === "y") {
    w = "Y" + w.substring(1);
  }

  // Step 1a
  let re = /^(.+?)(ss|i)es$/;
  let re2 = /^(.+?)([^s])s$/;

  if (re.test(w)) {
    w = w.replace(re, "$1$2");
  } else if (re2.test(w)) {
    w = w.replace(re2, "$1$2");
  }

  // Step 1b
  re = /^(.+?)eed$/;
  re2 = /^(.+?)(ed|ing)$/;
  if (re.test(w)) {
    let fp = re.exec(w);
    if (fp) {
      re = new RegExp(mgr0);
      if (re.test(fp[1])) {
        re = /.$/;
        w = w.replace(re, "");
      }
    }
  } else if (re2.test(w)) {
    let fp = re2.exec(w);
    if (fp) {
      stem = fp[1];
      re2 = new RegExp(s_v);
      if (re2.test(stem)) {
        w = stem;
        re2 = /(at|bl|iz)$/;
        let re3 = new RegExp("([^aeiouylsz])\\1$");
        let re4 = new RegExp("^" + C + v + "[^aeiouwxy]$");
        if (re2.test(w)) {
          w = w + "e";
        } else if (re3.test(w)) {
          re = /.$/;
          w = w.replace(re, "");
        } else if (re4.test(w)) {
          w = w + "e";
        }
      }
    }
  }

  // Step 1c
  re = /^(.+?)y$/;
  if (re.test(w)) {
    let fp = re.exec(w);
    if (fp) {
      stem = fp[1];
      re = new RegExp(s_v);
      if (re.test(stem)) {
        w = stem + "i";
      }
    }
  }

  // Step 2
  re = /^(.+?)(ational|tional|enci|anci|izer|bli|alli|entli|eli|ousli|ization|ation|ator|alism|iveness|fulness|ousness|aliti|iviti|biliti|logi)$/;
  if (re.test(w)) {
    let fp = re.exec(w);
    if (fp) {
      stem = fp[1];
      suffix = fp[2];
      re = new RegExp(mgr0);
      if (re.test(stem)) {
        w = stem + step2list[suffix];
      }
    }
  }

  // Step 3
  re = /^(.+?)(icate|ative|alize|iciti|ical|ful|ness)$/;
  if (re.test(w)) {
    let fp = re.exec(w);
    if (fp) {
      stem = fp[1];
      suffix = fp[2];
      re = new RegExp(mgr0);
      if (re.test(stem)) {
        w = stem + step3list[suffix];
      }
    }
  }

  // Step 4
  re = /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/;
  re2 = /^(.+?)(s|t)(ion)$/;
  if (re.test(w)) {
    let fp = re.exec(w);
    if (fp) {
      stem = fp[1];
      re = new RegExp(mgr1);
      if (re.test(stem)) {
        w = stem;
      }
    }
  } else if (re2.test(w)) {
    let fp = re2.exec(w);
    if (fp) {
      stem = fp[1] + fp[2];
      re2 = new RegExp(mgr1);
      if (re2.test(stem)) {
        w = stem;
      }
    }
  }

  // Step 5
  re = /^(.+?)e$/;
  if (re.test(w)) {
    let fp = re.exec(w);
    if (fp) {
      stem = fp[1];
      re = new RegExp(mgr1);
      re2 = new RegExp(meq1);
      let re3 = new RegExp("^" + C + v + "[^aeiouwxy]$");
      if (re.test(stem) || (re2.test(stem) && !(re3.test(stem)))) {
        w = stem;
      }
    }
  }

  re = /ll$/;
  re2 = new RegExp(mgr1);
  if (re.test(w) && re2.test(w)) {
    re = /.$/;
    w = w.replace(re, "");
  }

  if (firstch === "y") {
    w = "y" + w.substring(1);
  }

  return w;
}

export const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't",
  "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by",
  "can", "can't", "cannot", "could", "couldn't", "did", "didn't", "do", "does", "doesn't", "doing",
  "don't", "down", "during", "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't",
  "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here", "here's", "hers", "herself",
  "him", "himself", "his", "how", "how's", "i", "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is",
  "isn't", "it", "it's", "its", "itself", "let's", "me", "more", "most", "mustn't", "my", "myself", "no",
  "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves",
  "out", "over", "own", "same", "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't", "so",
  "some", "such", "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there",
  "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to",
  "too", "under", "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were",
  "weren't", "what", "what's", "when", "when's", "where", "where's", "which", "while", "who", "who's", "whom",
  "why", "why's", "with", "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your",
  "yours", "yourself", "yourselves",
  // Common exam filler words
  "state", "explain", "describe", "define", "discuss", "determine", "calculate", "find", "derive",
  "show", "prove", "illustrate", "write", "give", "briefly", "detail", "following", "with", "diagram", "marks",
  "neat", "sketch", "example", "examples", "suitable", "short", "note", "notes", "differentiate", "compare"
]);

export function tokenize(text: string, filterStopWords: boolean = true): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 1);

  if (!filterStopWords) return words;

  return words
    .filter(w => !STOP_WORDS.has(w))
    .map(w => stemWord(w));
}
