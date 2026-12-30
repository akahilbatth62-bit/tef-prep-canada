"""Helpers that build bilingual guide HTML (French line, English line under it)."""
import html
E = lambda s: html.escape(s, quote=False)
def bi(fr, en, tag='p'):
    return f'<div class="bi"><{tag} class="fr">{fr}</{tag}><p class="en">{E(en)}</p></div>\n'
def h2(id_, fr, en=None, nav=None):
    return f'<h2 id="{id_}"' + (f' data-nav="{E(nav)}"' if nav else '') + f'>{E(fr)}</h2>\n' + (f'<p class="en sub">{E(en)}</p>\n' if en else '')
def h3(fr, en=None):
    return f'<h3>{E(fr)}</h3>\n' + (f'<p class="en sub">{E(en)}</p>\n' if en else '')
def note(s): return f'<p class="note">{s}</p>\n'
def card(inner): return f'<div class="gcard">\n{inner}</div>\n'
def lst(pairs, ordered=True):
    t = 'ol' if ordered else 'ul'
    return f'<{t} class="bilist">' + ''.join(f'<li><span class="fr">{fr}</span><span class="en">{E(en)}</span></li>' for fr, en in pairs) + f'</{t}>\n'
