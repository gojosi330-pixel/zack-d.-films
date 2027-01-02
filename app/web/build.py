"""Builds ../docs, the browser / iPhone version served by GitHub Pages, from www/. Called by publish.sh."""
import glob, json, os, shutil
here = os.path.dirname(os.path.abspath(__file__)); www = here + '/../www'; out = here + '/../../docs'
shutil.rmtree(out, ignore_errors=True); shutil.copytree(www, out)
for f in ['web.js', 'push.js', 'g.html', 'app.webmanifest', 'iphone.mp4', 'iphone.jpg', *map(os.path.basename, glob.glob(here + '/icon-*.png'))]: shutil.copy(f'{here}/{f}', out)
# the paper reader's source, which the founder's Cloudflare account copies from the public site repository (app/reader)
shutil.copytree(here + '/../reader', out + '/reader', ignore=shutil.ignore_patterns('node_modules', '.wrangler'))
# the download page: /app/ with the Android file
os.makedirs(out + '/app'); shutil.copytree(here + '/ad', out + '/app/ad'); shutil.copy(here + '/app/Dubai-Nursing-Clinic.apk', out + '/app/')
# the update feed of the Android app (from 1.7)
shutil.copy(here + '/../update.json', out + '/app/'); shutil.copytree(here + '/../updates', out + '/app/updates')
g = open(here + '/app/index.html', encoding='utf-8').read().replace('__SIZE__', '%.1f' % (os.path.getsize(here + '/app/Dubai-Nursing-Clinic.apk') / 1e6)); open(out + '/app/index.html', 'w', encoding='utf-8').write(g)
# the same page as /download: no redirect on the way, so it also opens where an old service worker is still installed
open(out + '/download.html', 'w', encoding='utf-8').write(g.replace('href="../"', 'href="./"').replace('../', '').replace('href="Dubai', 'href="app/Dubai').replace('github.io/app/', 'github.io/download'))
v = open(www + '/version.txt').read().strip(); p = out + '/index.html'; s = open(p, encoding='utf-8').read()
head = ('<meta name="theme-color" content="#ffffff"><meta name="description" content="عيادة دبي التمريضية، النجف. حجز، خدمات، ومحادثة.">'
        '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="عيادة دبي">'
        '<meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="format-detection" content="telephone=no">'
        '<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="logo.svg">')
for a, b in (('<link rel="stylesheet"', head + '<link rel="stylesheet"'), ('<script src="pdf.js"></script>', '<script src="pdf.js"></script><script src="web.js"></script><script src="push.js"></script>')):
    assert s.count(a) == 1, a
    s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s); open(out + '/.nojekyll', 'w').close()
files = ['./'] + sorted(os.path.relpath(f, out) for f in glob.glob(out + '/**/*', recursive=True) if os.path.isfile(f) and '/app/' not in f[len(out):] and '/reader/' not in f[len(out):] and not f.endswith(('download.html', 'iphone.mp4', 'iphone.jpg')) and not f.endswith(('LICENSE', 'index.html')))
open(out + '/sw.js', 'w').write(open(here + '/sw.js').read().replace('__V__', v).replace('__FILES__', json.dumps(files)))
print('docs: version', v, len(files), 'files')
