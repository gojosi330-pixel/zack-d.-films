# interpolate to 24 fps (with optional slow-down), then Real-ESRGAN general x4v3 to 1080x1920
# python3 fix/upscale.py name slow frames
import onnxruntime as ort,sys,os,numpy as np,cv2,subprocess
m=ort.InferenceSession('fix/a.onnx')
for spec in sys.argv[1:]:
    n,slow,k=spec.split(':');k=int(k);d='fr/'+n;os.makedirs(d,exist_ok=True)
    r=subprocess.run(['ffmpeg','-v','error','-i',f'clips/w_{n}.mp4','-vf',f'setpts={slow}*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1','-frames:v',str(k),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
    F=np.frombuffer(r,np.uint8).reshape(-1,832,480,3);print(n,len(F),flush=True)
    for i,f in enumerate(F):
        p=f'{d}/{i:03d}.jpg'
        if os.path.exists(p):continue
        y=m.run(None,{'input':(f.transpose(2,0,1)[None]/255).astype(np.float32)})[0][0].transpose(1,2,0)
        y=(np.clip(y,0,1)*255).astype(np.uint8);y=cv2.resize(y,(1108,1920),interpolation=cv2.INTER_AREA)[:,14:1094]
        cv2.imwrite(p,y[...,::-1],[1,95])
