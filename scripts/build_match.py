"""Build the offline matcher from RUN's handbook sources. Run with python3 scripts/build_match.py."""
import base64
import json
import re
from pathlib import Path

import build_docs as handbook

ROOT = Path(handbook.RUN)
SRC = ROOT / 'src/match'
SNAPSHOT = '2027-01-01'
BASE = 'https://github.com/BryceYuuu/RUN/blob/main/docs/'
NAMES = {'mx-temp': ('墨西哥', '🇲🇽'), 'pa-inv': ('巴拿马', '🇵🇦'), 'ar-dn': ('阿根廷', '🇦🇷')}


def clean_facts(detail):
    return [[key, value] for key, value in detail.get('facts', []) if key and value]


def catalogue():
    rows = []
    for p in handbook.progs:
        slug, rid = p['country_slug'], p['slug']
        country, en, flag = handbook.META[slug][:3]
        details = handbook.DETAILS[rid]
        rows.append(dict(id=rid, country=country, flag=flag, name=p['programme'].removeprefix(country).strip(),
                         region='欧洲', key=slug, kind=p['route_type'], state=p['status'],
                         family=p['family'], pr=p['pr'], facts=clean_facts(details),
                         verified=p.get('verified', ''), origin='RUN 欧洲篇', url='europe/'+slug+'.md#'+rid,
                         sources=[[i['title'] or '政策来源', i['url']] for i in p.get('sources', [])[:4]]))
    for g in handbook.GLOBAL:
        path = ROOT/'src/global_notes'/f"{g['slug']}.md"
        links = re.findall(r'\[([^\]]+)\]\((https://[^)]+)\)', path.read_text())
        for r in g['routes']:
            country, flag = NAMES.get(r['id'], (g['name'], g['flag']))
            sources = r.get('sources') or list(g['links']) or links
            rows.append(dict(id=r['id'], country=country, flag=flag,
                             name=r['name'].removeprefix(flag).strip(), region='全球篇', key=g['slug'],
                             kind=r['type'], state=r.get('status', 'open'), family='', pr='',
                             facts=clean_facts(r), verified=r.get('verified', ''), origin='RUN 全球篇',
                             url='global/'+g['slug']+'.md#'+r['id'], sources=sources[:5]))
    extra_sources = {
        '墨西哥': ['墨西哥驻上海总领馆签证信息', 'https://consulmex.sre.gob.mx/shanghai/english/visa-information'],
        '巴拿马': ['巴拿马移民局', 'https://www.migracion.gob.pa/'],
        '阿根廷': ['阿根廷数字游民官方入口', 'https://www.argentina.gob.ar/servicio/obtener-una-residencia-transitoria-como-nomada-digital'],
    }
    for r in rows:
        if not r['sources'] and r['country'] in extra_sources:
            r['sources'] = [extra_sources[r['country']]]
    holiday_links = {
        'au': 'https://immi.homeaffairs.gov.au/what-we-do/whm-program/overview',
        'nz': 'https://www.immigration.govt.nz/work/working-holiday-visas/',
    }
    for key, country, flag in [('nz', '新西兰', '🇳🇿'), ('au', '澳大利亚', '🇦🇺')]:
        rows.append(dict(id=key+'-wh', country=country, flag=flag, name='打工度假（首次申请）',
                         region='打工度假补充', key=key, kind='holiday', state='quota',
                         family='', pr='通常偏临时', facts=[], verified='', origin='打工度假补充', url='routes/working-holiday.md#'+key+'-wh',
                         sources=[['官方计划入口', holiday_links[key]]]))
    for r in rows:
        relative, anchor = r['url'].split('#')
        if (ROOT/'docs'/relative).read_text().count(f'id="{anchor}"') != 1:
            raise ValueError('Missing or duplicate handbook anchor: '+r['url'])
        r['url'] = BASE + r['url']
    if len(set(r['id'] for r in rows)) != len(rows):
        raise ValueError('Duplicate route IDs')
    return rows


def inline(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


def build():
    html = (SRC/'template.html').read_text()
    for file in ['style.css', 'insights.css', 'rules.js', 'mobility.js', 'global.js', 'profile.js', 'app.js', 'insights.js']:
        html = html.replace('/*'+file+'*/', (SRC/file).read_text().strip())
    html = html.replace('/*ROUTES*/', inline(catalogue())).replace('/*DATE*/', SNAPSHOT)
    avatar = base64.b64encode((SRC/'bryce.png').read_bytes()).decode('ascii')
    html = html.replace('/*AVATAR*/', 'data:image/png;base64,'+avatar)
    scenery = base64.b64encode((SRC/'journey.webp').read_bytes()).decode('ascii')
    html = html.replace('/*SCENERY*/', 'data:image/webp;base64,'+scenery)
    mapping = json.loads((SRC/'traditional.json').read_text())
    html = html.replace('/*TRAD*/', inline(mapping))
    (ROOT/'docs/RUN-Match.html').write_text(html)
    print('Built offline matcher from', len(handbook.progs), 'Europe routes and',
          sum(len(c['routes']) for c in handbook.GLOBAL), 'global routes + 2 working holidays')


if __name__ == '__main__':
    build()
