"""Original 3D explanatory objects, transparent RGBA, no third-party marks.
Render with Blender --background --python tools/campus-film/render-cutouts.py.
Object proportions are illustrative, not a representation of a specific product."""
import bpy, math, os
from mathutils import Vector
from math import pi,sin,cos
from pathlib import Path
out=Path(os.environ.get("CUTOUT_RAW","/tmp/gd-cutout-png"));out.mkdir(parents=True,exist_ok=True)
def material(name,color,metal=.0,rough=.35):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get("Principled BSDF");p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;return m
def use(o,m):
 o.data.materials.append(m);return o
def block(name,x,y,z,sx,sy,sz,m,b=.07,rot=(0,0,0)):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.name=name;o.dimensions=(sx,sy,sz);o.rotation_euler=rot;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 mod=o.modifiers.new("Polished edge","BEVEL");mod.width=min(b,sx/4,sy/4,sz/4);mod.segments=4;o.modifiers.new("Weighted normals","WEIGHTED_NORMAL");use(o,m);return o
def ball(x,y,z,r,m,scale=(1,1,1)):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r,location=(x,y,z));o=bpy.context.object;o.scale=scale;use(o,m);bpy.ops.object.shade_smooth();return o
def disk(x,y,z,r,d,m,rotation=(pi/2,0,0)):
 bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=d,location=(x,y,z),rotation=rotation);o=bpy.context.object;mod=o.modifiers.new("Bevel","BEVEL");mod.width=.025;mod.segments=3;o.modifiers.new("Normals","WEIGHTED_NORMAL");use(o,m);return o
def link(a,b,m,r=.055):
 mid=(Vector(a)+Vector(b))/2;v=Vector(b)-Vector(a);bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=r,depth=v.length,location=mid);o=bpy.context.object;o.rotation_euler=v.to_track_quat("Z","Y").to_euler();use(o,m);bpy.ops.object.shade_smooth()
def ring(x,y,z,r,minor,m,rotation=(pi/2,0,0)):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=minor,major_segments=48,minor_segments=12,location=(x,y,z),rotation=rotation);o=bpy.context.object;use(o,m);bpy.ops.object.shade_smooth()
def reset():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=40;sc.cycles.use_denoising=False;sc.render.resolution_x=400;sc.render.resolution_y=400;sc.render.resolution_percentage=100;sc.render.film_transparent=True;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
 sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.world.color=(.23,.25,.23)
 def area(name,loc,power,size,color):
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
 area("Key", (3,-6,5),800,5,(1,.93,.79));area("Fill",(-4,-3,2),600,5,(.81,.94,1));area("Rim",(1,3,4),1000,4,(.97,1,.85));area("Top",(0,0,6),400,4,(1,.93,.84))
 bpy.ops.object.camera_add(location=(3,-7,3.3));c=bpy.context.object;c.rotation_euler=(-c.location).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=3.65;sc.camera=c
 return sc
G=material("Deep polished emerald",(.025,.22,.12),.28,.25);M=material("Mint ceramic",(.24,.62,.43),.15,.27);D=material("Graphite",(.018,.035,.029),.5,.24);A=material("Champagne metal",(.81,.56,.24),.67,.25);P=material("Ivory paper",(.89,.86,.72),0,.38);S=material("Screen glass",(.065,.17,.15),.28,.16);W=material("Warm alert",(.9,.34,.12),.14,.27)
def phone():
 block("rim",0,0,0,1.12,.24,2.12,A,.12);block("screen",0,-.14,0,1.00,.04,1.96,D,.08);block("display",0,-.168,0, .91,.03,1.68,S,.08);block("notch",0,-.195,.72,.3,.025,.065,D,.016);disk(0,-.19,-.87,.035,.02,A)
 for k in range(3):block("abstract message",-.13,-.20,.37-k*.27,.52,.012,.065,M,.015)
def server():
 for i in range(3):
  z=-.64+.64*i;block("rack",0,0,z,2,.66,.5,D,.08);block("front",0,-.35,z,1.90,.04,.36,G,.04)
  for j in range(5):block("vent",-.72+j*.18,-.38,z,.12,.03,.13,A,.02)
  ball(.73,-.395,z,.067,M,(1,.4,1))
def laptop():
 block("base",0,-.42,-.65,2.25,1.49,.16,A,.06);block("keyboard",0,-.4,-.55,2.02,1.26,.035,D,.02)
 for y in [-.25,-.03,.19,.41]:
  for x in range(-5,6):block("key",x*.16,y-.37,-.52,.13,.14,.025,M,.01)
 block("touchpad",0,-.91,-.525,.52,.28,.025,A,.03)
 block("lid",0,.27,.15,2.25,.16,1.42,A,.075,rot=(-.22,0,0));block("display",0,.15,.15,2.08,.045,1.27,S,.05,rot=(-.22,0,0))
def ledger():
 for i,(x,y,z) in enumerate([(-.8,0,-.35),(0,0,.25),(.8,0,.85)]):
  if i:link((x-.8,0,z-.6),(x,0,z),A,.075)
  block("block",x,y,z,.78,.7,.72,G if i!=1 else M,.11);block("record",x,-.365,z,.53,.045,.41,P,.035)
  for j in range(2):block("row",x,-.40,z-.09+j*.18,.34,.018,.04,G,.01)
def lock():
 ring(0,0,.52,.48,.115,A);block("lock body",0,0,-.32,1.47,.62,1.22,G,.17)
 disk(0,-.34,-.25,.17,.06,A);block("keyhole",0,-.37,-.42,.11,.04,.32,A,.02)
def document(kind='document'):
 block("paper",0,0,0,1.45,.08,2.00,P,.04)
 block("heading",-0.17,-.072,.69,.85,.03,.13,G,.02)
 for i in range(5):block("text",-0.05,-.07,.38-i*.25,1.05-(i%3)*.18,.025,.055,D,.015)
 if kind=='invoice': disk(.35,-.095,-.65,.27,.08,A);link((.2,-.15,-.65),(.33,-.15,-.77),G,.035);link((.33,-.15,-.77),(.51,-.15,-.53),G,.035)
def chart():
 # A generic empty chart with axes and example candles; no numerical price claim.
 link((-1,0,-.85),(-1,0,.9),A,.04);link((-1,0,-.85),(1.05,0,-.85),A,.04)
 for x,lo,hi,body,mat in [(-.56,-.55,.43,.35,M),(.02,-.14,.83,.44,G),(.58,-.45,.51,.30,A)]:
  link((x,0,lo),(x,0,hi),D,.045);block("example candle",x,0,(lo+hi)/2,.27,.23,body,mat,.035)
def clock():
 disk(0,0,0,1.04,.24,A);disk(0,-.14,0,.94,.10,P)
 for k in range(12):
  th=k*pi/6;link((.76*sin(th),-.21,.76*cos(th)),(.86*sin(th),-.21,.86*cos(th)),G,.035)
 link((0,-.23,0),(0,-.23,.53),D,.055);link((0,-.23,0),(.44,-.23,-.20),D,.055);ball(0,-.28,0,.09,A)
def people():
 for x,z,s,mat in [(-.72,-.18,.75,M),(.70,-.18,.75,A),(0,0,1,G)]:
  ball(x,0,z+.48*s,.35*s,mat);ball(x,0,z-.35*s,.48*s,mat,scale=(1,.63,1.2))
def money():
 for x,z in [(-.6,-.32),(.48,-.32),(-.20,.27)]:
  disk(x,0,z,.53,.19,A);disk(x,-.12,z,.42,.04,P);ring(x,-.15,z,.34,.02,A)
def network():
 points=[(-.85,0,-.58),(.85,0,-.58),(0,0,.95),(0,0,.02)]
 for a,b in [(0,1),(1,2),(2,0),(0,3),(1,3),(2,3)]:link(points[a],points[b],A,.067)
 for i,p in enumerate(points):ball(*p,.22,G if i<3 else M)
def check(warn=False):
 disk(0,0,0,1.04,.27,W if warn else G);disk(0,-.15,0,.88,.04,A if warn else M)
 if warn:link((0,-.20,.55),(0,-.20,-.10),D,.10);ball(0,-.21,-.39,.10,D)
 else:link((-.46,-.2,0),(-.13,-.2,-.32),D,.105);link((-.13,-.2,-.32),(.52,-.2,.38),D,.105)
def brain():
 block("processor",0,0,0,1.60,.25,1.6,D,.11);block("die",0,-.145,0,1.05,.042,1.05,G,.065)
 for i in range(5):
  for x,z,sx,sz in [(-.94,-.55+i*.275,.22,.10),(.94,-.55+i*.275,.22,.10),(-.55+i*.275, .94,.10,.22),(-.55+i*.275,-.94,.10,.22)]:block("pin",x,0,z,sx,.13,sz,A,.018)
 for ix in range(3):
  for iz in range(3):ball(-.28+ix*.28,-.18,-.28+iz*.28,.066,M)
def wallet():
 block("wallet body",0,0,-.15,1.96,.66,1.26,G,.13);block("fold",0,-.355,-.16,1.86,.05,1.13,M,.07)
 for x,z,mat in [(-.40,.59,P),(.14,.67,A),(.62,.56,D)]:block("card",x,.1,z,.72,.13,.85,mat,.05)
 block("strap",.65,-.41,-.3,.62,.115,.41,G,.09);disk(.64,-.48,-.30,.09,.04,A)
def key():
 ring(-.55,0,.40,.42,.11,A);link((-.23,0,.15),(.66,0,-.64),A,.13);block("tooth",.54,0,-.31,.18,.26,.43,A,.04,rot=(0,.79,0));block("tooth",.80,0,-.58,.18,.26,.34,A,.04,rot=(0,.79,0))
def email():
 block("envelope",0,0,0,2.08,.22,1.34,P,.09);link((-1.00,-.15,.62),(0,-.16,-.06),G,.06);link((1,-.15,.62),(0,-.16,-.06),G,.06);link((-1,-.15,-.59),(-.18,-.16,.03),A,.035);link((1,-.15,-.59),(.18,-.16,.03),A,.035)
def magnifier():
 ring(-.20,0,.28,.68,.105,A);disk(-.20,0,.28,.58,.055,S);link((.34,0,-.24),(.92,0,-.91),G,.14)
def bank():
 block("foundation",0,0,-.83,2.30,.75,.20,A,.05);block("body",0,0,-.10,2.07,.66,1.18,P,.06);block("entablature",0,-.1,.58,2.30,.68,.22,A,.035)
 for x in [-.75,-.25,.25,.75]:block("column",x,-.42,-.08,.20,.21,1.08,A,.035)
 block("pediment",0,-.14,.86,1.85,.55,.30,G,.045)
def globe():
 ball(0,0,0,.94,G)
 for th in [0,pi/3,2*pi/3]:ring(0,0,0,.95,.026,A,rotation=(pi/2,0,th))
 for z in [-.46,0,.46]:ring(0,0,z,math.sqrt(max(.01,.94**2-z*z)),.026,M,rotation=(0,0,0))
def browser():
 block("window",0,0,0,2.2,.22,1.63,D,.10);block("page",0,-.135,-.04,2.02,.04,1.32,P,.05);block("top bar",0,-.18,.55,2.02,.06,.23,G,.035)
 for x in [-.78,-.59,-.40]:ball(x,-.23,.55,.055,A)
 for i in range(3):block("page column",-.5+i*.53,-.17,-.1,.40,.023,.58,M,.02)
def code():
 block("terminal",0,0,0,2.05,.32,1.54,D,.12)
 for i in range(4):
  z=.43-i*.29;link((-.73,-.21,z),(-.56,-.21,z+.08),A,.032);link((-.56,-.21,z+.08),(-.73,-.21,z+.16),A,.032);block("line",.15,-.21,z+.08,.98-(i%2)*.32,.04,.07,M,.02)
def layers():
 for i,(color,z) in enumerate([(D,-.66),(G,-.18),(M,.30),(P,.78)]):
  block("network layer",0,0,z,1.72,.88,.20,color,.08)
  for x in [-.58,0,.58]:ball(x,-.46,z,.07,A)
 for x in [-.65,.65]:link((x,0,-.57),(x,0,.67),A,.038)
def bridge():
 for x in [-.82,.82]:
  for i in range(2):block("chain block",x,0,-.57+i*.52,.74,.66,.49,G if x<0 else M,.07)
  block("bridge support",x,0,.28,.23,.22,.76,A,.04)
 block("bridge deck",0,-.02,.28,1.68,.40,.18,P,.05)
 for y in [-.27,.23]:
  link((-.82,y,.41),(-.82,y,.80),A,.05);link((.82,y,.41),(.82,y,.80),A,.05)
  link((-.82,y,.80),(0,y,.49),A,.035);link((0,y,.49),(.82,y,.80),A,.035)
 for x in [-.4,0,.4]:block("transfer packet",x,-.1,.47,.17,.16,.17,A,.025)
assets={'bridge':bridge,'layers':layers,'phone':phone,'server':server,'computer':laptop,'ledger':ledger,'lock':lock,'document':document,'chart':chart,'clock':clock,'people':people,'money':money,'network':network,'check':check,'brain':brain,'wallet':wallet,'key':key,'email':email,'search':magnifier,'bank':bank,'globe':globe,'browser':browser,'code':code,'warning':lambda:check(True),'invoice':lambda:document('invoice')}
for name,render in assets.items():
 if os.environ.get('CUTOUT_ONLY') and name not in os.environ['CUTOUT_ONLY'].split(','):continue
 sc=reset();render();sc.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True);print("CUTOUT",name,flush=True)
