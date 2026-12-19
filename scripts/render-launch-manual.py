"""Render the client launch manual from its editable Markdown source.
Requires Python 3 and reportlab.
Usage: python scripts/render-launch-manual.py [source.md] [output.pdf]
"""
import re, sys, os
from pathlib import Path
from html import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate,PageTemplate,Frame,Paragraph,Spacer,Table,TableStyle,PageBreak,NextPageTemplate,XPreformatted

repo=Path(__file__).resolve().parent.parent
name='FORGE_Elesitesi_es_Ugyfelatadasi_Kezikonyv'
source=Path(sys.argv[1]) if len(sys.argv)>1 else repo/'docs'/(name+'.md')
output=Path(sys.argv[2]) if len(sys.argv)>2 else repo/'docs'/(name+'.pdf')
dirs=[Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts',Path('/usr/share/fonts/truetype/dejavu'),Path('/usr/share/fonts/truetype/liberation2')]
sets=[('arial.ttf','arialbd.ttf','ariali.ttf','arialbi.ttf'),('DejaVuSans.ttf','DejaVuSans-Bold.ttf','DejaVuSans-Oblique.ttf','DejaVuSans-BoldOblique.ttf'),('LiberationSans-Regular.ttf','LiberationSans-Bold.ttf','LiberationSans-Italic.ttf','LiberationSans-BoldItalic.ttf')]
for folder in dirs:
    for names in sets:
        paths=[folder/n for n in names]
        if all(p.is_file() for p in paths):
            try:
                for n,p in zip(('Forge','ForgeBold','ForgeItalic','ForgeBoldItalic'),paths): pdfmetrics.registerFont(TTFont(n,str(p)))
                break
            except Exception:
                continue
    else: continue
    break
else: raise RuntimeError('Install Arial, DejaVu Sans or Liberation Sans.')
pdfmetrics.registerFontFamily('Forge',normal='Forge',bold='ForgeBold',italic='ForgeItalic',boldItalic='ForgeBoldItalic')
INK=colors.HexColor('#1B2126'); ORANGE=colors.HexColor('#C74712'); MUTED=colors.HexColor('#505A60'); LINE=colors.HexColor('#D9DDE0'); PALE=colors.HexColor('#F4F5F5'); DARK=colors.HexColor('#182027'); WHITE=colors.white
W,H=A4; M=48; CW=W-2*M
BODY=ParagraphStyle('Body',fontName='Forge',fontSize=10.1,leading=14.1,textColor=INK,spaceAfter=7.1,allowWidows=0,allowOrphans=0)
H1=ParagraphStyle('Section',parent=BODY,fontName='ForgeBold',fontSize=19,leading=23,spaceBefore=9,spaceAfter=13,keepWithNext=True)
H2=ParagraphStyle('Subsection',parent=BODY,fontName='ForgeBold',fontSize=13.2,leading=17,textColor=ORANGE,spaceBefore=9,spaceAfter=6,keepWithNext=True)
LIST=ParagraphStyle('List',parent=BODY,leftIndent=18,firstLineIndent=0,bulletIndent=2,spaceAfter=6)
GATE=ParagraphStyle('Gate',parent=BODY,fontName='ForgeBold',fontSize=10,leading=14.3,spaceBefore=7,spaceAfter=9,backColor=colors.HexColor('#FCEEE7'),borderColor=ORANGE,borderWidth=.6,borderPadding=8,borderRadius=3)
CELL=ParagraphStyle('Cell',parent=BODY,fontSize=8.6,leading=11.4,spaceAfter=0)
HEAD=ParagraphStyle('TableHead',parent=CELL,textColor=WHITE,fontName='ForgeBold')
CODE=ParagraphStyle('Code',fontName='Forge',fontSize=8.65,leading=12,textColor=INK,backColor=PALE,borderPadding=8,spaceBefore=4,spaceAfter=9)
REF='https://github.com/KomarCsaba/FORGE_Engineering/blob/main/'
def inline(s):
    pat=re.compile(r'\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\x60([^\x60]+)\x60')
    out=[]; pos=0
    for m in pat.finditer(s):
        out.append(escape(s[pos:m.start()]))
        if m.group(1) is not None:
            url=m.group(2)
            if not url.startswith(('https://','http://','#')): url=(REF+url[3:]) if url.startswith('../') else REF+'docs/'+url
            out.append('<link href="%s" color="#A83C10"><u>%s</u></link>'%(escape(url,quote=True),escape(m.group(1))))
        elif m.group(3) is not None: out.append('<b>%s</b>'%escape(m.group(3)))
        else: out.append('<b>%s</b>'%escape(m.group(4)))
        pos=m.end()
    out.append(escape(s[pos:]))
    return ''.join(out)

def cover(c,doc):
    c.saveState();c.setFillColor(DARK);c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(ORANGE);c.rect(0,H-15,W,15,fill=1,stroke=0)
    c.setFont('ForgeBold',40);c.setFillColor(WHITE);c.drawString(M,H-101,'FORGE')
    c.setFont('Forge',11);c.setFillColor(colors.HexColor('#C8CED1'));c.drawString(M,H-123,'E N G I N E E R I N G   / /   O P S   M A N U A L')
    c.setStrokeColor(colors.HexColor('#48545C'));c.line(M,H-143,W-M,H-143)
    c.setFillColor(colors.HexColor('#F59A62'));c.setFont('ForgeBold',10);c.drawString(M,H-181,'DOC-GO-LIVE-01  /  1.1  /  2026.12.19')
    cp=ParagraphStyle('CoverTitle',fontName='ForgeBold',fontSize=32,leading=37,textColor=WHITE)
    p=Paragraph('Demóból éles<br/>rendszerbe',cp);_,ph=p.wrap(CW,500);p.drawOn(c,M,H-210-ph)
    sub=ParagraphStyle('CoverSub',fontName='ForgeBold',fontSize=17,leading=22,textColor=colors.HexColor('#F59A62'))
    p=Paragraph('Élesítési és ügyfélátadási kézikönyv',sub);_,ph=p.wrap(CW,500);p.drawOn(c,M,H-312-ph)
    ds=ParagraphStyle('CoverBody',fontName='Forge',fontSize=12,leading=17,textColor=colors.HexColor('#E4E8EA'))
    p=Paragraph('Lépésről lépésre az ügyfélátvételtől a biztonságos élesítésig: környezetek, adatbázis, jogosultságok, CMS, e-mail, dokumentumkezelés, elfogadás és üzemeltetés.',ds);_,ph=p.wrap(CW,500);p.drawOn(c,M,H-359-ph)
    c.setStrokeColor(colors.HexColor('#48545C'))
    for i,(k,v) in enumerate([('KIINDULÓ ÁLLAPOT','Nuxt 4  /  Supabase  /  Vercel'),('CÉLÁLLAPOT','Valós B2B oldal, védett admin és működő üzemeltetés'),('VÉGREHAJTÁS','M0–M7  /  kötelező kapuk  /  elfogadási jegyzőkönyv')]):
        y=H-479-i*57;c.line(M,y,W-M,y);c.setFont('ForgeBold',8);c.setFillColor(colors.HexColor('#F59A62'));c.drawString(M,y-17,k)
        c.setFont('Forge',10.2);c.setFillColor(WHITE);c.drawString(M,y-35,v)
    c.setFont('Forge',9);c.setFillColor(colors.HexColor('#C8CED1'));c.drawString(M,55,'Belső üzemeltetési dokumentum  /  Magyar  /  8c2269c');c.restoreState()
def body_page(c,doc):
    c.saveState();c.setFillColor(DARK);c.rect(0,H-37,W,37,fill=1,stroke=0);c.setFillColor(ORANGE);c.rect(0,H-37,7,37,fill=1,stroke=0)
    c.setFont('ForgeBold',9);c.setFillColor(WHITE);c.drawString(M,H-23,'FORGE ENGINEERING  /  ÜGYFÉLÁTADÁSI KÉZIKÖNYV')
    c.setStrokeColor(LINE);c.line(M,39,W-M,39);c.setFont('Forge',8);c.setFillColor(MUTED);c.drawString(M,25,'DOC-GO-LIVE-01  /  1.1  /  2026.12.19');c.drawRightString(W-M,25,f'{doc.page}. oldal');c.restoreState()
class Manual(BaseDocTemplate):
    def afterFlowable(self,f):
        mark=getattr(f,'bookmark',None)
        if mark:
            key,title=mark;self.canv.bookmarkPage(key);self.canv.addOutlineEntry(title,key,level=0,closed=False)
doc=Manual(str(output),pagesize=A4,title='FORGE Engineering – Élesítési és ügyfélátadási kézikönyv',author='FORGE Engineering',subject='Ügyfélfelvétel, élesítés és átadás',leftMargin=M,rightMargin=M,topMargin=54,bottomMargin=50)
frame=Frame(M,50,CW,H-105,leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)
doc.addPageTemplates([PageTemplate(id='cover',frames=frame,onPage=cover),PageTemplate(id='body',frames=frame,onPage=body_page)])
story=[Spacer(1,1),NextPageTemplate('body'),PageBreak()]
lines=source.read_text(encoding='utf-8-sig').splitlines();i=0;section_count=0
def table_from(rows):
    n=len(rows[0])
    if n==3:
        if rows[0][0]=='Név': widths=[CW*.46,CW*.25,CW*.29]
        elif rows[0][0]=='Sorrend': widths=[CW*.10,CW*.55,CW*.35]
        elif rows[0][0]=='Kapu': widths=[CW*.39,CW*.16,CW*.45]
        else: widths=[CW*.31,CW*.29,CW*.40]
    elif n==2: widths=[CW*.34,CW*.66]
    else: widths=[CW/n]*n
    data=[]
    for j,row in enumerate(rows):
        if len(row)!=n: raise ValueError(f'Bad table {row}')
        values=[]
        for k,cell in enumerate(row):
            a=inline(cell)
            if rows[0][0]=='Mérföldkő' and j>0 and k==0:
                match=re.match(r'(M[0-7])',cell)
                if match: a='<link href="#%s" color="#A83C10"><u>%s</u></link>'%(match.group(1),escape(cell))
            values.append(Paragraph(a,HEAD if j==0 else CELL))
        data.append(values)
    heights=[None]+[32]*(len(rows)-1) if rows[0][0]=='Kapu' else None
    t=Table(data,colWidths=widths,rowHeights=heights,repeatRows=1,hAlign='LEFT',splitByRow=1)
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),DARK),('ROWBACKGROUNDS',(0,1),(-1,-1),[WHITE,PALE]),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),5.5),('BOTTOMPADDING',(0,0),(-1,-1),5.5),('LINEBELOW',(0,0),(-1,0),1.2,ORANGE),('LINEBELOW',(0,1),(-1,-1),.35,LINE)]))
    return t
while i<len(lines):
    line=lines[i].strip()
    if not line or line.startswith('# ') or line.startswith('**DOC-GO-LIVE-01'): i+=1;continue
    if line.startswith('## '):
        title=line[3:]
        if title.startswith(('M0','M2','M4','M5','M6','A fejlesztési fázisok','Ellenőrzési bizonyíték')): story.append(PageBreak())
        match=re.match(r'(M[0-7])',title);key=match.group(1) if match else 'section-%d'%section_count
        p=Paragraph(inline(title),H1);p.bookmark=(key,title);story.append(p);section_count+=1;i+=1;continue
    if line.startswith('### '):
        if line.startswith('### 4.3'): story.append(PageBreak())
        st=ParagraphStyle('TableHeading',parent=H2,keepWithNext=False) if line.startswith('### Pontos változónevek') else H2
        story.append(Paragraph(inline(line[4:]),st));i+=1;continue
    if line.startswith((chr(96)*3,'~~~')):
        code=[];i+=1
        while i<len(lines) and not lines[i].strip().startswith((chr(96)*3,'~~~')): code.append(lines[i]);i+=1
        story.append(XPreformatted(escape('\n'.join(code)),CODE));i+=1;continue
    if line.startswith('|'):
        rows=[]
        while i<len(lines) and lines[i].strip().startswith('|'):
            rw=[x.strip() for x in lines[i].strip().strip('|').split('|')]
            if not all(re.fullmatch(r':?-+:?',x) for x in rw):rows.append(rw)
            i+=1
        story.append(table_from(rows));story.append(Spacer(1,9));continue
    if line.startswith('**Kapunyitás:**'):
        story.append(Paragraph('[ ] '+inline(line),GATE));story.append(Spacer(1,8));i+=1;continue
    li=re.match(r'^(\d+\.) (.*)$',line)
    if li: story.append(Paragraph(inline(li.group(2)),LIST,bulletText=li.group(1)));i+=1;continue
    if line.startswith('- '):story.append(Paragraph(inline(line[2:]),LIST,bulletText='-'));i+=1;continue
    story.append(Paragraph(inline(line),BODY));i+=1
output.parent.mkdir(parents=True,exist_ok=True)
doc.build(story)
print(f'Rendered {output}')
