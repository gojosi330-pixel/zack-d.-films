// writes www/logo.svg from the clinic logo used in the ads
import fs from 'fs';const s=fs.readFileSync(new URL('../ad-dubai-clinic/scenes.js',import.meta.url),'utf8'),i=s.indexOf('export const LOGO=')+18;
const L=Function('return '+s.slice(i,s.indexOf('};',i)+1))();
fs.writeFileSync(new URL('./www/logo.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="574 118 520 484"><path fill="#1668dc" d="${L.d}"/><path fill="#1668dc" d="${L.h}"/><path fill="#0a2a78" d="${L.p}"/></svg>`);
