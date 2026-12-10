// ОБЯЗАТЕЛЬНО К УДАЛЕНИЮ после фикса тришейка в ngx-scrollbar
// это довольно тупо, но пока приходиться жить так из-за CWS

const fs = require('fs');
const path = require('path');

const DIST = path.resolve(__dirname, 'dist');

const SEARCH = /https:\/\/(?:cdn\.jsdelivr\.net|flackr\.github\.io)[^`'"\s]*/g;
const REPLACE = 'assets/scroll-timeline-polyfill.js';

function walk(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(p, out);
        else if (/\.(m?js)$/.test(entry.name)) out.push(p);
    }
    return out;
}

module.exports = async function () {
    const files = walk(DIST);
    let touched = 0;

    for (const file of files) {
        const src = fs.readFileSync(file, 'utf8');
        if (!SEARCH.test(src)) continue;
        SEARCH.lastIndex = 0;
        fs.writeFileSync(file, src.replace(SEARCH, REPLACE));
        touched++;
    }

    if (touched === 0) {
        console.info('[ngx-scrollbar workaround] CDN URL not found');
    } else {
        console.warn(`[ngx-scrollbar workaround] Replaced in ${touched} file(s)`);
    }
}
