const {app,BrowserWindow,ipcMain,Menu,screen}=require('electron');
const path=require('path');const fs=require('fs');let win,drag,timer;let prefs={size:360,autostart:true};
function save(){try{fs.writeFileSync(path.join(app.getPath('userData'),'prefs.json'),JSON.stringify({...prefs,bounds:win.getBounds()}))}catch{}}
function clamp(x,y,w,h){const a=screen.getDisplayNearestPoint({x,y}).workArea;return [Math.round(Math.max(a.x,Math.min(x,a.x+a.width-w))),Math.round(Math.max(a.y,Math.min(y,a.y+a.height-h)))];}
app.whenReady().then(()=>{try{prefs={...prefs,...JSON.parse(fs.readFileSync(path.join(app.getPath('userData'),'prefs.json')))}}catch{}const a=screen.getPrimaryDisplay().workArea;const s=Math.max(240,Math.min(720,prefs.size));let [x,y]=clamp(prefs.bounds?.x??a.x+a.width-s-30,prefs.bounds?.y??a.y+a.height-s-20,s,s);win=new BrowserWindow({width:s,height:s,x,y,transparent:true,frame:false,resizable:false,alwaysOnTop:true,skipTaskbar:true,hasShadow:false,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});if(app.isPackaged)app.setLoginItemSettings({openAtLogin:prefs.autostart,path:process.env.PORTABLE_EXECUTABLE_FILE||app.getPath('exe')});prefs.size=s;win.loadFile('index.html');win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());
let sizing=false;
function applyBounds(x,y,size){
  const [left,top]=clamp(x,y,size,size);
  win.setBounds({x:left,y:top,width:size,height:size});
}
// Never feed DPI-rounded native bounds back into the next move.
function move(final=false){
  const p=screen.getCursorScreenPoint();
  if(!final && p.x===drag.x && p.y===drag.y)return;
  drag.x=p.x;drag.y=p.y;
  applyBounds(p.x-drag.dx,p.y-drag.dy,drag.size);
}
ipcMain.on('drag',(_,active)=>{
  clearInterval(timer);
  if(active && !sizing){
    const p=screen.getCursorScreenPoint(),b=win.getBounds();
    drag={dx:p.x-b.x,dy:p.y-b.y,size:prefs.size,x:p.x,y:p.y};
    timer=setInterval(()=>move(),16);
  }else{
    if(drag)move(true);
    drag=null;
    save();
  }
});
ipcMain.on('sizing',(_,enabled)=>{sizing=enabled===true&&!drag});
ipcMain.on('size',(_,size)=>{
  if(drag||!sizing||!Number.isFinite(size))return;
  prefs.size=Math.round(Math.max(240,Math.min(720,size)));
  const {x,y}=win.getBounds();
  applyBounds(x,y,prefs.size);
});
win.on('closed',()=>clearInterval(timer));
ipcMain.on('pass',(_,v)=>{if(!drag)win.setIgnoreMouseEvents(!!v,{forward:true})});
ipcMain.on('menu',()=>{win.setIgnoreMouseEvents(false);Menu.buildFromTemplate([{label:'canny · 黑猫',enabled:false},{type:'separator'},...['idle','sleep','eat','groom','happy'].map((v,i)=>({label:['陪伴','睡觉','吃饭','舔爪','开心'][i],click:()=>win.webContents.send('action',v)})),{type:'separator'},{label:'拖动边框调整大小',click:()=>win.webContents.send('resize-mode')},{label:'开机自启',type:'checkbox',checked:prefs.autostart,click:item=>{prefs.autostart=item.checked;if(app.isPackaged)app.setLoginItemSettings({openAtLogin:item.checked,path:process.env.PORTABLE_EXECUTABLE_FILE||app.getPath('exe')});save()}},{label:'始终置顶',type:'checkbox',checked:win.isAlwaysOnTop(),click:item=>win.setAlwaysOnTop(item.checked)},{label:'退出',click:()=>app.quit()}]).popup({window:win})});win.on('close',save)});app.on('window-all-closed',()=>{clearInterval(timer);app.quit()});
