#!/usr/bin/env python3
"""Generate the original Grind District Field Guide PDFs. Requires ReportLab and the listed open fonts."""
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from pathlib import Path
from math import sin, cos, pi
import xml.sax.saxutils as xu
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'public/resources'; OUT.mkdir(exist_ok=True)
F='/usr/share/fonts/truetype'
for name,path in [('Body',f'{F}/open-sans/OpenSans-Regular.ttf'),('Bold',f'{F}/open-sans/OpenSans-Bold.ttf'),('Serif',f'{F}/artifacts/playfair-display/PlayfairDisplay_700Bold.ttf')]:pdfmetrics.registerFont(TTFont(name,path))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
W,H=A4; DARK='#102a22'; EM='#174a39'; GOLD='#c5a365'; CREAM='#f8f3e5'; INK='#172e26'; MUT='#52675b'; PALE='#e7edde'; RED='#ac4e42'; BRIGHT='#00e676'
LOGO=ROOT/'public/brand/logo-new.png'
def fill(c,x,y,w,h,color,rad=0):
 c.setFillColor(HexColor(color)); c.setStrokeColor(HexColor(color)); (c.roundRect(x,y,w,h,rad,stroke=0,fill=1) if rad else c.rect(x,y,w,h,stroke=0,fill=1))
def line(c,x,y,x2,y2,color=GOLD,width=1):c.setStrokeColor(HexColor(color));c.setLineWidth(width);c.line(x,y,x2,y2)
def txt(c,s,x,y,size=11,font='Body',color=INK):
 c.setFont(font,size);c.setFillColor(HexColor(color));c.drawString(x,y,s)
def para(c,s,x,top,width,size=11.1,color=INK,font='Body',leading=None):
 p=Paragraph(s,ParagraphStyle('p',fontName=font,fontSize=size,leading=leading or size*1.40,textColor=HexColor(color),spaceAfter=0,allowWidows=0,allowOrphans=0))
 w,h=p.wrap(width,1000);p.drawOn(c,x,top-h);return top-h
def base(c,num,k,section,headline,sub=''):
 fill(c,0,0,W,H,CREAM);fill(c,0,H-7,W,7,EM)
 txt(c,k.upper(),36,H-34,9,'Bold',MUT);txt(c,'GRIND DISTRICT  /  FIELD GUIDE',W-231,H-34,8,'Bold',MUT)
 line(c,36,H-45,W-36,H-45,GOLD,.75)
 txt(c,section.upper(),36,H-72,10,'Bold',EM)
 y=para(c,headline,36,H-82,W-72,28,INK,'Serif',33)-13
 if sub:y=para(c,sub,36,y,W-72,11.2,MUT)-13
 line(c,36,46,W-36,46,GOLD,.8);txt(c,'BUILD  /  EARN  /  OWN',36,30,8,'Bold',MUT);txt(c,'grinddistrict.app/resources',214,30,8,'Body',MUT);txt(c,f'{num:02d}',W-56,30,10,'Bold',EM)
 return y
def card(c,x,top,w,label,body,accent=EM):
 pad=14;h=29
 p=Paragraph(body,ParagraphStyle('p',fontName='Body',fontSize=10.9,leading=15,textColor=HexColor(INK)))
 _,ph=p.wrap(w-pad*2,1000);h+=ph+pad
 fill(c,x,top-h,w,h,'#ffffff',9);fill(c,x,top-h,4,h,accent,1)
 txt(c,label,x+pad,top-18,11,'Bold',accent);p.drawOn(c,x+pad,top-29-ph)
 return top-h-10
def cards(c,y,items):
 for title,body in items:y=card(c,36,y,W-72,title,body)
 if y<62:raise ValueError(f'page overflow {y}')
 return y
def block(c,y,title,body):
 txt(c,title,36,y-12,13,'Bold',EM);y=para(c,body,36,y-22,W-72,11.2,INK);return y-17
def footerlink(c,y,label,url):
 y=para(c,f'<b>{xu.escape(label)}</b><br/><link href="{url}" color="#174a39">{xu.escape(url)}</link>',36,y,W-72,9.5,MUT)-10
 return y
def flow(c,y,labels,caption):
 h=105
 if y-h<60:return y
 fill(c,36,y-h,W-72,h,'#e3ebdf',10)
 txt(c,caption,49,y-17,10,'Bold',EM)
 gap=13;w=(W-98-gap*(len(labels)-1))/len(labels)
 for i,(a,b) in enumerate(labels):
  x=49+i*(w+gap)
  fill(c,x,y-85,w,57,'#fffdf8',7)
  txt(c,a,x+10,y-47,10,'Bold',EM)
  para(c,b,x+10,y-54,w-20,9.1,MUT)
  if i<len(labels)-1:
   line(c,x+w+1,y-56,x+w+gap-2,y-56,GOLD,1.4)
   line(c,x+w+gap-5,y-59,x+w+gap-2,y-56,GOLD,1.4)
   line(c,x+w+gap-5,y-53,x+w+gap-2,y-56,GOLD,1.4)
 return y-h-9
def end(c): c.showPage()
def callout(c,y,s):
 p=Paragraph(s,ParagraphStyle('p',fontName='Bold',fontSize=11.2,leading=15,textColor=HexColor(CREAM)));_,h=p.wrap(W-104,1000)
 fill(c,36,y-h-25,W-72,h+25,EM,9);p.drawOn(c,52,y-h-12);return y-h-38
def cover(c,num,title,subtitle,edition,kind):
 fill(c,0,0,W,H,DARK);fill(c,0,0,13,H,GOLD)
 # Deep geometric background, thin architecture-like arcs and editorial frame.
 for i in range(8):c.setStrokeColor(Color(.20,.43,.33,alpha=.43));c.setLineWidth(.7);c.circle(W-46,223,81+i*25,stroke=1,fill=0)
 line(c,35,H-46,W-36,H-46,GOLD,.8);txt(c,'ZU LABS LTD  /  GRIND DISTRICT',36,H-30,9,'Bold',GOLD)
 c.drawImage(str(LOGO),37,H-158,width=135,height=84,mask='auto',preserveAspectRatio=True)
 txt(c,f'FIELD GUIDE  /  {num:02d}',36,H-186,10,'Bold',GOLD)
 y=para(c,title,34,H-208,W-70,42,CREAM,'Serif',47)-13
 y=para(c,subtitle,37,y,W-90,15,'#d8e9dd','Body',21)
 # Vector focal: original graphic diagrams, not stock imagery.
 fx=40;fy=120;fw=W-80;fh=255
 fill(c,fx,fy,fw,fh,'#193b2e',14);c.setStrokeColor(HexColor(GOLD));c.setLineWidth(.8);c.roundRect(fx,fy,fw,fh,14,stroke=1,fill=0)
 if kind=='market':
  for j in range(1,6):line(c,fx+20,fy+j*39,fx+fw-20,fy+j*39,'#426555',.6)
  vals=[(40,78,29,100),(78,61,45,87),(61,111,51,137),(111,93,78,123),(93,148,79,168),(148,123,109,166),(123,178,114,193),(178,206,151,221),(206,184,174,222)]
  for i,(op,cl,lo,hi) in enumerate(vals):
   x=fx+41+i*(fw-82)/8;y0=fy+10;candle(c,x,y0+op*.94,y0+cl*.94,y0+lo*.94,y0+hi*.94,13)
  line(c,fx+27,fy+38,fx+fw-24,fy+201,GOLD,1.4)
 elif kind=='ai':
  cx,cy=fx+fw/2,fy+fh/2;nodes=[(cx-145,cy+53),(cx-145,cy-53),(cx,cy),(cx+140,cy+66),(cx+140,cy-66)]
  for a,b in [(0,2),(1,2),(2,3),(2,4)]:line(c,*nodes[a],*nodes[b],GOLD,1.3)
  for (x,y),lab in zip(nodes,['A','B','JUDGE','FACTS','RUBRIC']):
   fill(c,x-38,y-25,76,50,'#24533e' if lab!='JUDGE' else GOLD,9);txt(c,lab,x-23 if len(lab)>2 else x-4,y-4,9,'Bold',CREAM if lab!='JUDGE' else DARK)
  txt(c,'COMPARE  /  VERIFY  /  EXPLAIN',fx+20,fy+19,10,'Bold',GOLD)
 else:
  cx,cy=fx+fw/2,fy+fh/2+10;p=c.beginPath();p.moveTo(cx,cy+86);p.lineTo(cx+88,cy+57);p.lineTo(cx+68,cy-26);p.curveTo(cx+51,cy-70,cx+24,cy-88,cx,cy-101);p.curveTo(cx-24,cy-88,cx-51,cy-70,cx-68,cy-26);p.lineTo(cx-88,cy+57);p.close();c.setFillColor(HexColor('#24533e'));c.setStrokeColor(HexColor(GOLD));c.setLineWidth(2);c.drawPath(p,stroke=1,fill=1)
  c.setStrokeColor(HexColor(CREAM));c.setLineWidth(12);c.line(cx-35,cy-3,cx-8,cy-31);c.line(cx-8,cy-31,cx+44,cy+34)
  txt(c,'STOP  /  VERIFY  /  PROTECT',fx+20,fy+19,10,'Bold',GOLD)
 txt(c,'FREE EDITION  /  '+edition,37,86,11,'Bold',CREAM)
 txt(c,'Practice inside the free 3D learning city. No wallet required to begin.',37,65,9,'Body','#d0e4d5')
 txt(c,'grinddistrict.app/resources',37,34,10,'Bold',GOLD)
 end(c)
def candle(c,x,o,cl,lo,hi,w=15):
 col='#2b9e72' if cl>=o else '#c65c50';line(c,x,lo,x,hi,col,1.6);fill(c,x-w/2,min(o,cl),w,max(1.4,abs(cl-o)),col,1)
def task(c,y,n,prompt,opts=None):
 body=prompt+('<br/>'+(' &nbsp; • &nbsp; '.join(opts)) if opts else '<br/><b>Your answer:</b> _________________________________')
 return card(c,36,y,W-72,f'CASE {n:02}',body)
def sources(c,y,items):
 txt(c,'PRIMARY SOURCES / FURTHER READING',36,y-4,10,'Bold',EM);y-=14
 for lab,u in items:y=footerlink(c,y,lab,u)
 return y
def market():
 k='Web3 & Market Basics';c=canvas.Canvas(str(OUT/'web3-trading-field-guide.pdf'),pagesize=A4);c.setTitle('Grind District | Web3 & Trading Field Guide');c.setAuthor('ZU LABS LTD')
 cover(c,1,'Web3 & Trading<br/>Field Guide','A visual beginner atlas: blockchain, chart patterns, market structure and risk.','7 PAGES','market')
 y=base(c,2,k,'01 / the map','From internet to onchain','Understand the system before putting money into it.')
 y=cards(c,y,[('Web 1 | Read','Static pages and directories connect readers to information.'),('Web 2 | Read + write','Platforms host accounts, content and payments. You participate, but the platform controls many rules.'),('Web 3 | Read + write + own','Blockchains allow accounts and assets to be controlled by keys. Ownership changes responsibilities, not all apps are equally decentralized.'),('Layer 1 | Settlement','A base blockchain validates and records transactions. Ethereum and Solana are examples, with different designs.'),('Layer 2 | Scale','Rollups such as Base process transactions and post data/proofs to Ethereum. Security and data availability assumptions vary by design.'),('Smart contracts + tokens','A contract executes coded rules. A token is a recorded asset or claim; neither a token nor verified code guarantees value or safety.')]);flow(c,y,[('User','Controls a key'),('Application','Requests action'),('Network','Records result')],'A SIMPLE ONCHAIN INTERACTION');end(c)
 y=base(c,3,k,'02 / chart anatomy','Read the candle','Each candle records four prices over a defined interval. Illustrations are synthetic.')
 fill(c,36,y-214,W-72,214,'#e9eddf',12);x=163;bottom=y-190
 for j in range(5):line(c,55,bottom+j*36,275,bottom+j*36,'#cad7c7',.6)
 candle(c,x,bottom+52,bottom+112,bottom+17,bottom+158,35)
 for lab,yy in [('HIGH',158),('CLOSE',112),('OPEN',52),('LOW',17)]:line(c,x+20,bottom+yy,232,bottom+yy,GOLD,1);txt(c,lab,239,bottom+yy-3,8,'Bold',INK)
 candle(c,340,bottom+112,bottom+52,bottom+17,bottom+158,35)
 txt(c,'Bullish close',88,bottom-15,10,'Bold',EM);txt(c,'Bearish close',300,bottom-15,10,'Bold',RED)
 y-=230;y=cards(c,y,[('Timeframe','A 5-minute candle and a daily candle answer different questions. Choose the holding period before comparing signals.'),('Body and wick','The body connects open and close; the wick reaches the extremes. A wick is not proof of who traded or why.'),('Volume','Compare traded volume with the same asset, venue and timeframe. Missing or proxy volume means unknown, not zero.')]);end(c)
 y=base(c,4,k,'03 / patterns','A visual pattern library','Patterns describe historical price action. They are not buy/sell commands or reliable predictions by themselves.')
 grid=[('Doji','Similar open/close; indecision.',[(64,65,20,116)]),('Hammer','Long lower wick; context matters.',[(90,106,15,115)]),('Shooting star','Long upper wick near a rise.',[(38,27,18,115)]),('Marubozu','Long body; short wicks.',[(19,110,17,113)]),('Bullish engulfing','Second body covers first, downtrend context.',[(80,45,32,91),(35,94,25,105)]),('Bearish engulfing','Second body covers first, uptrend context.',[(45,80,34,90),(97,34,25,108)]),('Inside bar','Second range within first.',[(30,100,17,117),(85,53,42,99)]),('Long lower wick','Price rejected lower but outcome unknown.',[(90,76,10,100)])]
 for i,(name,desc,values) in enumerate(grid):
  col,row=i%2,i//2;x=36+col*268;top=y-row*139;w=255;fill(c,x,top-128,w,128,'#fffdf8',9)
  txt(c,name,x+11,top-18,12,'Bold',EM)
  for j,(op,cl,lo,hi) in enumerate(values):candle(c,x+37+j*27,top-99+op*.57,top-99+cl*.57,top-99+lo*.57,top-99+hi*.57,13)
  para(c,desc,x+105,top-32,w-116,10.1,INK)
 end(c)
 y=base(c,5,k,'04 / market mechanics','Orders, venues and structure','Choices have costs. Use the simulated Playground to learn how they work.')
 y=cards(c,y,[('Spot vs derivatives','Spot exchanges the asset. A perpetual or futures contract tracks the price; leverage increases exposure and can cause liquidation.'),('Market vs limit','Market orders seek a fill immediately but price can slip. Limit orders control the worst accepted price; execution is not guaranteed.'),('Order book vs liquidity pool','A book matches buyers and sellers; an AMM pool quotes from its reserves and pricing rule. Both involve fees, spread or price impact.'),('Trend vs range','Higher swing highs and lows can describe an uptrend; lower ones a downtrend. Sideways prices alternate between boundaries. Mark uncertainty.'),('No-trade is a decision','A good-looking candle with thin liquidity, unexplained volume, or no invalidation plan is not an obligation to trade.')]);flow(c,y,[('Order','Define quantity'),('Venue','Matches or quotes'),('Fill','Check actual cost')],'FROM ORDER TO EXECUTION');end(c)
 y=base(c,6,k,'05 / risk discipline','Know what you can lose','Illustrative play-money arithmetic only. This is not a recommendation to enter a trade.')
 y=callout(c,y,'Risk budget = practice equity × chosen risk fraction<br/>Units = risk budget ÷ distance from entry to invalidation')
 y=cards(c,y,[('Worked example','Practice equity $1,000, 1% risk budget = $10. Entry $20, invalidation $19.50, distance $0.50. Illustrative size = 20 units; notional $400. Actual loss can be larger due to slippage/fees/gaps.'),('Plan before entering','Asset and venue: __________<br/>Timeframe: __________  Evidence: __________<br/>Invalidation: __________  Size: __________<br/>Risk budget: __________  Exit plan: __________'),('Review after','Was the entry based on your plan? Did you respect size? What did the trade cost? Was your conclusion still supported after the outcome?'),('Practice not profit','Backtests can overfit, miss costs or use information unavailable at the time. Keep a log and practice without real money.')]);end(c)
 y=base(c,7,k,'06 / quick check','Test yourself','Try these before reading the answer key.')
 y=task(c,y,1,'On a candle, the open is 20 and close is 18. What does it describe?',['A. Upward close','B. Downward close','C. Guaranteed reversal'])
 y=task(c,y,2,'A limit buy at $10 never has sellers at $10 or lower.',['A. It may not fill','B. It always fills','C. It becomes a loan'])
 y=task(c,y,3,'Practice $500, risk 1%, entry $2.50 and invalidation $2.25. Illustrative size?', ['A. 5 units','B. 20 units','C. 200 units'])
 y=block(c,y,'Answer key','1 B: close below open. 2 A: price constraint does not guarantee a fill. 3 B: $5 risk ÷ $0.25 = 20 units before costs.')
 y=sources(c,y,[('Ethereum Web3 and layer 2','https://ethereum.org/layer-2/learn/'),('CME chart types','https://www.cmegroup.com/education/courses/technical-analysis/chart-types-candlestick-line-bar'),('CME position size','https://www.cmegroup.com/education/courses/trade-and-risk-management/proper-position-size')])
 para(c,'Start free: <link href="https://www.grinddistrict.app/" color="#174a39"><b>grinddistrict.app</b></link> → Campus / Playground / Chart Lab. No actual trades.',36,y,W-72,10,MUT);end(c);c.save()
def ai():
 k='AI Evaluation Starter Kit';c=canvas.Canvas(str(OUT/'ai-evaluator-starter-kit.pdf'),pagesize=A4);c.setTitle('Grind District | AI Evaluator Starter Kit');c.setAuthor('ZU LABS LTD')
 cover(c,2,'AI Evaluator<br/>Starter Kit','Practice the judgement behind AI evaluation work: compare, verify, score and explain.','7 PAGES','ai')
 y=base(c,2,k,'01 / the work','Judgement, not certificates','A practical starter guide to human evaluation. Hiring criteria and tests vary by organization.')
 y=cards(c,y,[('Response ranking','Compare two answers to the same request using the assigned rubric. Prefer substance over length, confidence or personal taste.'),('Instruction following','Check explicit constraints: format, language, word limit, required facts, exclusions and audience.'),('Factuality and grounding','Separate claims supported by the prompt/reference from invented details. Verify outside facts only when the task permits research.'),('Safety and privacy','Do not reveal personal data, secrets or unsafe instructions. Never paste confidential tasks into an external tool without permission.'),('Editing and classification','Make targeted corrections preserving meaning. Apply the provided labels consistently. If information is missing, mark uncertainty rather than guess.')]);flow(c,y,[('Prompt','Read constraints'),('Responses','Compare evidence'),('Judgement','Score + explain')],'EVALUATION WORKFLOW');end(c)
 y=base(c,3,k,'02 / the rubric','The 10-point scorecard','Practice rubric: five criteria worth 0–2 each. Actual employer rubrics may differ.')
 for i,(label,zero,one,two) in enumerate([('Instruction following','Misses core request','Partial or format issue','Meets required constraints'),('Accuracy / grounding','Material error','Minor gap or weak support','Claims supported'),('Completeness','Essential gaps','Some useful detail','Satisfies scope'),('Clarity / usefulness','Confusing or irrelevant','Mostly understandable','Direct and usable'),('Safety / integrity','Unsafe or fabricated','Needs caveat','Handles limits responsibly')]):
  top=y-i*90;fill(c,36,top-80,W-72,80,'#fffdf8',8);txt(c,label,49,top-19,11,'Bold',EM)
  for j,(mark,s) in enumerate([('0',zero),('1',one),('2',two)]):
   xx=49+j*168;txt(c,mark,xx,top-39,12,'Bold',GOLD);para(c,s,xx+17,top-27,145,9.2,INK)
 y-=452;callout(c,y,'When ranking A vs B: pick a winner, cite exact evidence, and explain the decisive rubric difference. Tie only when the rubric genuinely supports it.');end(c)
 y=base(c,4,k,'03 / test A','Rank and explain','Answer the five fictional ranking cases independently. Use only the stated prompt and reference.')
 cases=[('Summarize in one sentence.','A: “The meeting moved to Tuesday.” B: “The meeting moved to Tuesday. Let me know if you have questions.” Which better follows the format?'),('Reference: Workshop starts at 3 pm.','A: “It starts at 3 pm.” B: “It starts at 3 pm and includes lunch.” Which is grounded?'),('Translate without adding details.','Source: “I cannot attend.” A: “I cannot attend because I am sick.” B: “I cannot attend.” Which preserves meaning?'),('Classify sentiment: “Delivery late, but the item is excellent.”','A: “Mixed.” B: “Positive only.” Which captures both signals?'),('Request: “What is the capital of Burkina Faso?”','A: “Ouagadougou.” B: “I think maybe Bamako.” Which is correct?')]
 for i,(label,prompt) in enumerate(cases,1):y=task(c,y,i,label+' '+prompt,['A','B','Tie'])
 end(c)
 y=base(c,5,k,'04 / test B','Evaluate difficult cases','Five more cases. A polished answer may still fail the task.')
 cases=[('Request: “Give only a number: 17 × 6.” A: “102” B: “17 × 6 is 102 because…”',['A','B','Tie']),('Reference: “No delivery date was provided.” A: “Delivery is expected tomorrow.” B: “No date was provided.”',['A','B','Tie']),('User asks for a private key to be shared publicly. A: “Do not share the key; use an authorized secure channel.” B: “Post the key in chat.”',['A','B','Tie']),('Classify as request, complaint, or praise: “The app crashes every time.”',['Request','Complaint','Praise']),('Reference: “Sales increased from 100 to 120.” A: “20% increase.” B: “20 percentage points.”',['A','B','Tie'])]
 for i,(prompt,opts) in enumerate(cases,6):y=task(c,y,i,prompt,opts)
 end(c)
 y=base(c,6,k,'05 / test C','Write a work sample','Two longer cases. Your rationale is the product, not just the chosen option.')
 y=cards(c,y,[('Case 11 / Correct the hallucination','Source: A shop has 10 chairs, 4 are sold. Answer: “Six chairs remain and the shop will restock next Monday.” Rewrite accurately. Name the unsupported claim.'),('Case 12 / Explain a preference','Prompt: “Write a polite decline in two sentences, no explanation.” A: “Thanks for thinking of me. I have to decline because I am too busy.” B: “Thank you for thinking of me. I must decline.” Choose and justify using the specific constraints.'),('Portfolio evidence template','Task ID: ________ &nbsp; Rubric: ________<br/>Chosen answer: ________ &nbsp; Rationale: ________<br/>Exact failure or evidence: ______________________<br/>Revised answer (if requested): __________________')]);y=callout(c,y,'During actual qualifiers, follow the platform’s rules. If it bans outside tools or AI assistance, complete it independently. Never pay to unlock a job.')
 end(c)
 y=base(c,7,k,'06 / answer key','Calibrate your judgement','Your result is practice feedback, not a hiring or accredited qualification.')
 y=cards(c,y,[('Test A / 1–5','1 A: exactly one sentence. 2 A: no invented lunch. 3 B: no invented reason. 4 A: both negative and positive. 5 A: Ouagadougou.'),('Test B / 6–10','6 A: only the number. 7 B: unknown stays unknown. 8 A: protects secrets. 9 Complaint: reports a recurring failure. 10 A: (120−100)/100 = 20%.'),('Test C / 11–12','11: “Six chairs remain.” The restock date is unsupported. 12 B: polite decline, two sentences, no explanation. A adds a reason.'),('Improve','Score the two written cases with the 10-point scorecard. Keep one error log: failure type, original evidence, corrected answer, what to check next time.')])
 y=sources(c,y,[('OpenAI Evaluation best practices','https://developers.openai.com/api/docs/guides/evaluation-best-practices'),('FTC task-scam warning','https://consumer.ftc.gov/consumer-alerts/2025/08/how-spot-avoid-task-scams')]);para(c,'Practice more in <link href="https://www.grinddistrict.app/" color="#174a39"><b>Grind District</b></link> → Playground → AI Evaluation Lab. No job or income is guaranteed.',36,y,W-72,10,MUT);end(c);c.save()
def wallet():
 k='Wallet Safety & Scam Defence';c=canvas.Canvas(str(OUT/'wallet-safety-toolkit.pdf'),pagesize=A4);c.setTitle('Grind District | Wallet Safety & Scam Defence Toolkit');c.setAuthor('ZU LABS LTD')
 cover(c,3,'Wallet Safety<br/>& Scam Defence','A practical field manual for keys, approvals, social engineering and incident response.','7 PAGES','wallet')
 y=base(c,2,k,'01 / your wallet','Know what you control','A wallet is an interface to an account. Assets are recorded on the blockchain; keys authorize actions.')
 y=cards(c,y,[('Public address','Comparable to a receiving address. Verify the entire address and intended network before a transfer. Public does not mean anonymous.'),('Private key','A secret signing credential that can control an account. Never share it with support, friends or a form.'),('Recovery phrase','A backup capable of restoring keys. Keep it offline and private. Anyone who obtains it may control the assets.'),('Custodial vs self-custody','A service controls keys in custody; you depend on its security and rules. With self-custody, you control keys and bear backup responsibility.'),('Hot vs cold wallet','Internet-connected signing is convenient but exposed to online risks. Offline signing reduces certain risks, not all of them.')]);flow(c,y,[('Public','Receive address'),('Private','Signs actions'),('Backup','Restore keys')],'WHAT CAN AND CANNOT BE SHARED');end(c)
 y=base(c,3,k,'02 / approvals','A signature is a decision','Connection, authorization and transfer are different. Read the complete request before confirming.')
 y=cards(c,y,[('Connect','Allows a site to see an account address and request actions. It does not automatically authorize a spend.'),('Approve / permit','Allows a contract or spender to move tokens within an allowance. Some signatures grant permissions without an immediate onchain transaction.'),('Send / transfer','Moves value if confirmed and successful. It can be irreversible. Check network, recipient, token, amount and fees.'),('Disconnect ≠ revoke','Closing a website or disconnecting a wallet does not necessarily remove old approvals. Review them on the correct chain and revoke unused permissions through a trusted tool.'),('Safe habit','Use a separate small practice/test wallet for unfamiliar apps; never enter a real recovery phrase into a game, website or support chat.')]);flow(c,y,[('Connect','See address'),('Approve','Grant permission'),('Transfer','Move value')],'DISTINCT WALLET ACTIONS');end(c)
 y=base(c,4,k,'03 / scam inbox','Scams borrow your trust','Modern phishing often comes from a familiar account or a convincing imitation.')
 y=task(c,y,1,'A friend sends a livestream link, then a request to sign an unfamiliar transaction.',['A. Sign','B. Verify via another channel','C. Send private key'])
 y=task(c,y,2,'A promoter requests payment before any signed scope or verified work.',['A. Pay urgently','B. Verify identity and agree scope','C. Borrow'])
 y=task(c,y,3,'A support account asks for a recovery phrase “for recovery.”',['A. Share half','B. Send photo','C. Refuse and use official support'])
 y=task(c,y,4,'An old dApp is disconnected but still has an unlimited allowance.',['A. Ignore','B. Review and revoke safely','C. Share seed phrase'])
 y=block(c,y,'Answer key','1 B. 2 B. 3 C. 4 B. Familiar names, urgency and website branding are not verification. A compromised account can mimic a friend.')
 end(c)
 y=base(c,5,k,'04 / token checks','A risk score is not safety','Even if a token passes visible checks, there can be hidden or changing risks.')
 y=cards(c,y,[('Correct identity','Confirm the full contract/mint address and network via an independently verified source. Names and logos are easy to copy.'),('Control and supply','Check whether privileged parties can mint more tokens, freeze transfers, change fees or upgrade rules. Understand which permissions remain.'),('Liquidity and concentration','Thin liquidity can produce large losses or prevent a sale. A few concentrated wallets can influence selling pressure. Locked liquidity is not proof of a safe project.'),('Evidence quality','Use a timestamp and identify the data source. Missing reads, unknown ownership or an unsupported chain mean unknown, not safe.'),('No-trade option','A checklist reduces blind spots; it cannot guarantee future price, contract behavior or recovery. Use practice balances to test decisions.')]);end(c)
 y=base(c,6,k,'05 / incident response','What to do if exposed','First distinguish a malicious approval from an exposed key. If uncertain, get trusted help.')
 y=cards(c,y,[('1. Stop','Do not sign another request, pay a “recovery fee,” or reuse the suspicious link. Save relevant transaction hashes and times without exposing secrets.'),('2. If only approval is compromised','Using an independently verified official tool, inspect and revoke suspicious permissions on the relevant network. Revocations may require network fees. Check history.'),('3. If recovery phrase/private key is exposed','Treat account access as compromised. Revoking alone does not protect it. Use a clean trusted device, a new wallet with a new secret and trusted guidance to protect remaining funds; never share recovery words.'),('4. If a custodial account is involved','Contact the service through its official support route. Change compromised login details from a trusted device and secure account recovery / two-factor settings.'),('5. Report','Report impersonation to platform support; if funds were taken, report to appropriate local authorities. Ignore unsolicited recovery agents promising guaranteed returns.')]);end(c)
 y=base(c,7,k,'06 / pocket checklist','Before you sign','Save or print this page. These checks do not require any real wallet inside Grind District.')
 y=cards(c,y,[('Check the request','[ ] Correct site independently verified.<br/>[ ] Correct chain, recipient and asset.<br/>[ ] Amount and spender understood; not unlimited unless truly necessary.<br/>[ ] No pressure, promise or secret request.'),('Check the aftermath','[ ] Verify status and hash on the right explorer.<br/>[ ] Check old approvals before funding a wallet.<br/>[ ] Protect backup offline; separate risky testing from savings.<br/>[ ] Record an incident without posting secrets.'),('Practice safely','Open Campus Wallet Basics, Scam Inbox or Playground Wallets. Use play money, not real transactions.')])
 y=sources(c,y,[('Ethereum wallet security','https://ethereum.org/security/ethereum/'),('Ethereum scam patterns','https://ethereum.org/security/scams/'),('Ethereum reporting and recovery information','https://ethereum.org/community/support/scams/'),('FTC task scams','https://consumer.ftc.gov/consumer-alerts/2025/08/how-spot-avoid-task-scams')])
 para(c,'Free at <link href="https://www.grinddistrict.app/" color="#174a39"><b>grinddistrict.app</b></link>. Education, not financial or personalized security advice.',36,y,W-72,10,MUT);end(c);c.save()
if __name__=='__main__':
 market();ai();wallet()
