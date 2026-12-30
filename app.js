const $ = id => document.getElementById(id)
const tracks = [
  {name:'Rain', level:8, path:'M6 15a5 5 0 0 1 0-10 7 7 0 0 1 13 3 4 4 0 0 1 0 8M10 13l-2 5m7-5-3 8m6-3-1 3M6 20l-.5 1'},
  {name:'Thunder', level:9, path:'M7 16a5 5 0 0 1-1-10 7 7 0 0 1 13 3 4 4 0 0 1-1 8M13 10l-4 6h5l-4 6'},
  {name:'Birds', level:85, path:'M2 21l5-8 6-8a4 4 0 0 1 7 1l2 2-3 1c-1 8-5 11-12 10l-5 2Zm10-10-4 5m9-10h.1M11 19l-1 3m5-4 1 3'}
]
let context, master, loaded, playing=false, deadline=0
async function loadSound(file){
  const response=await fetch(file)
  if(!response.ok) throw Error('Missing audio')
  return context.decodeAudioData(await response.arrayBuffer())
}
for(const t of tracks){
  const row=document.createElement('div')
  row.className='row'
  row.innerHTML=`<button><svg viewBox="0 0 24 24"><path d="${t.path}"/></svg>${t.name}</button>
    <input type="range" aria-label="${t.name} volume"><output></output>`
  $('mix').append(row)
  const [mute,slider,value]=row.children
  let previous=t.level
  t.set=n=>{
    slider.value=n
    slider.style.setProperty('--v',n+'%')
    value.textContent=n+'%'
    mute.setAttribute('aria-pressed',n>0)
    mute.title=(n?'Mute ':'Unmute ')+t.name
    if(n) previous=n
    if(t.gain) t.gain.gain.setTargetAtTime(n/100,context.currentTime,.025)
    try{localStorage.setItem(t.name,n)}catch{}
  }
  slider.oninput=()=>t.set(+slider.value)
  mute.onclick=()=>t.set(+slider.value?0:previous)
  let saved
  try{saved=localStorage.getItem(t.name)}catch{}
  t.set(saved!=null && +saved>=0 && +saved<=100 ? +saved : t.level)
  t.load=async()=>{
    const files=t.name==='Birds'
      ? ['nightingale.mp3','birds.mp3','cuckoo.mp3','small-birds.mp3']
      : [t.name.toLowerCase()+'.mp3']
    const buffers=await Promise.all(files.map(loadSound))
    let next=0
    t.gain=context.createGain()
    t.gain.gain.value=slider.value/100
    t.gain.connect(master)
    // Only advance to the next recording once the current one has ended.
    t.start=()=>{
      const source=context.createBufferSource()
      source.buffer=buffers[next]
      next=(next+1)%buffers.length
      source.loop=t.name==='Rain'
      source.connect(t.gain)
      if(!source.loop){
        if(t.name==='Thunder') source.playbackRate.value=.94+Math.random()*.12
        source.onended=()=>t.start()
      }
      const gap=!t.started ? 0 : t.name==='Birds' ? 1 : 3+Math.random()*38
      source.start(context.currentTime+gap)
      t.started=true
    }
  }
}
$('reset').onclick=()=>tracks.forEach(t=>t.set(t.level))
const play=$('play')
function update(state){
  playing=state
  play.setAttribute('aria-label',state?'Pause':'Play')
  if(navigator.mediaSession) navigator.mediaSession.playbackState=state?'playing':'paused'
}
async function toggle(){
  if(play.disabled)return
  play.disabled=true
  $('error').textContent=''
  try{
    if(playing){
      master.gain.setTargetAtTime(0,context.currentTime,.035)
      await new Promise(resolve=>setTimeout(resolve,160))
      await context.suspend()
      update(false)
    }else{
      if(!context){
        context=new AudioContext()
        master=context.createGain()
        master.gain.value=0
        master.connect(context.destination)
      }
      await context.resume()
      loaded??=Promise.all(tracks.map(t=>t.load())).then(()=>tracks.forEach(t=>t.start()))
      await loaded
      master.gain.setTargetAtTime(1,context.currentTime,.2)
      update(true)
    }
  }catch{
    loaded=null
    $('error').textContent='Couldn’t play audio. Reconnect and try again.'
  }finally{play.disabled=false}
}
play.onclick=toggle
if(navigator.mediaSession){
  navigator.mediaSession.setActionHandler('play',()=>{if(!playing)toggle()})
  navigator.mediaSession.setActionHandler('pause',()=>{if(playing)toggle()})
}
const timer=$('timer')
function tick(){
  if(!deadline)return
  const left=Math.ceil((deadline-Date.now())/1000)
  if(left<=0){
    if(play.disabled)return
    if(playing)toggle()
    timer.value='0'
    timer.onchange()
  }else $('time').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
}
timer.onchange=()=>{
  deadline=+timer.value?Date.now()+timer.value*60000:0
  $('time').textContent='Sleep timer'
  tick()
}
setInterval(tick,1000)
async function offline(){
  try{
    await navigator.serviceWorker.register('./sw.js')
    await navigator.serviceWorker.ready
    $('offline').textContent='Ready offline'
    $('offline').className='ready'
  }catch{$('offline').textContent='Online only'}
}
offline()
