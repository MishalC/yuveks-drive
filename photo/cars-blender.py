# Builds the player's vehicles for the photo look: docs/photo/own-<name>.bin. Made entirely by this code, from nothing but measurements.
# usage: blender -b --disable-autoexec -P photo/cars-blender.py -- suv|hatch|bike|tuk [quick] [low]
# low makes own-<name>-low.bin, a version of about 4,000 triangles for the traffic.
import sys,os,math,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);sys.dont_write_bytecode=True
import bpy,importlib
import numpy as np
kit=importlib.import_module('cars-kit');from importlib import reload
for k in dir(kit):
 if not k.startswith('__'):globals()[k]=getattr(kit,k)
ARG=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['suv'];WHAT=ARG[0];QUICK='quick' in ARG
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT=os.path.join(HERE,'..','docs','photo')
stuff('paint','ffffff',.42,0,paint=1)
stuff('gap','040405',.95);stuff('black','0a0a0b',.07);stuff('rubber','101112',.72);stuff('seal','0c0c0d',.55);stuff('plastic','1b1c1e',.66,code='grain');stuff('liner','0b0b0c',.92);stuff('chrome','d9dcdf',.1,1);stuff('satin','a8abad',.34,1);stuff('steel','5b5e61',.5,1);stuff('rust','3a322c',.75,.3);stuff('cast','4a4c4f',.55,.8)
stuff('skid','55585b',.46,.55,code='grain');stuff('tyre','212121',.88,code='tyre');stuff('rim','b4b7ba',.24,1);stuff('rimdark','2b2d30',.38,.6);stuff('disc','8d8f90',.32,1);stuff('mesh','060607',.5,code='mesh')
stuff('tail','7a0407',.16,code='tail');stuff('brake','700406',.2,code='brake');stuff('redback','3a0204',.3,code='prism');stuff('reverse','b9bdc0',.2,code='reverse');stuff('amber','a04a10',.2,code='turn');stuff('bowl','b9bcc0',.16,1);stuff('head','dfe6ec',.12,code='head');stuff('run','e8edf1',.2,code='run');stuff('reflect','5e0406',.12,code='glint')
stuff('plateR','ffffff',.42,code='plateR');stuff('plateF','ffffff',.42,code='plateF')
stuff('cabin','18181a',.8);stuff('roofcloth','6b6760',.9,code='cloth');stuff('seat','202124',.75,code='cloth');stuff('dash','111214',.6);stuff('skin','6e4730',.52);stuff('trousers','2a2d35',.85,code='cloth');stuff('shoe','17130f',.5);stuff('scarf','1a1b1d',.85,code='cloth');stuff('visor','0a0d10',.05);stuff('shirt','8b97a3',.88,code='cloth');stuff('hair','0c0a09',.8);stuff('mirror','9aa4ae',.04,1)
stuff('steelrim','8f9396',.34,.85);stuff('cover','a3a7aa',.36,.55)
# glass: colour it gives off, and how much it hides
stuff('clear','04070a',.03,alpha=.42);stuff('dark','030405',.03,alpha=.8);stuff('redlens','5a0206',.04,code='lens',alpha=.42);stuff('amberlens','7a3204',.05,code='lens',alpha=.5);stuff('whitelens','11161a',.04,code='lens',alpha=.14)
t0=time.time();say=lambda *a:print(round(time.time()-t0,1),*a)
exec(open(os.path.join(HERE,'cars-parts.py'),encoding='utf8').read())
exec(open(os.path.join(HERE,'cars-'+WHAT+'.py'),encoding='utf8').read())
