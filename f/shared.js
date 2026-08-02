/* =========================================================
   NISTHA — shared runtime
   Canvas particle universe + scroll reveal + cursor glow
   ========================================================= */

(function(){
  const canvas = document.getElementById('particle-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, DPR;
  function resize(){
    DPR = Math.min(window.devicePixelRatio||1, 2);
    W = canvas.width = innerWidth*DPR;
    H = canvas.height = innerHeight*DPR;
    canvas.style.width = innerWidth+'px';
    canvas.style.height = innerHeight+'px';
  }
  resize();
  window.addEventListener('resize', resize);

  const mouse = {x: innerWidth/2, y: innerHeight/2, active:false};
  window.addEventListener('pointermove', e=>{
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    const glow = document.getElementById('cursor-glow');
    if(glow){ glow.style.left = e.clientX+'px'; glow.style.top = e.clientY+'px'; }
  });

  // which particle sets to render — set via body[data-particles="stars,fireflies,hearts"]
  const wanted = (document.body.dataset.particles || 'stars,fireflies').split(',').map(s=>s.trim());

  const rand = (a,b)=> a + Math.random()*(b-a);

  class Star{
    constructor(){this.reset();}
    reset(){
      this.x = rand(0,innerWidth); this.y = rand(0,innerHeight);
      this.r = rand(.4,1.8);
      this.baseA = rand(.25,1);
      this.tw = rand(1,3);
      this.phase = rand(0,Math.PI*2);
    }
    draw(t){
      const a = this.baseA * (0.5+0.5*Math.sin(t/1000*this.tw + this.phase));
      ctx.beginPath();
      ctx.arc(this.x*DPR, this.y*DPR, this.r*DPR, 0, Math.PI*2);
      ctx.fillStyle = `rgba(248,245,255,${a})`;
      ctx.fill();
    }
  }

  class Firefly{
    constructor(){this.reset();}
    reset(){
      this.x = rand(0,innerWidth); this.y = rand(0,innerHeight);
      this.vx = rand(-.2,.2); this.vy = rand(-.25,-.05);
      this.r = rand(1,2.6);
      this.hue = Math.random()>.5 ? '255,209,102' : '255,111,181';
      this.phase = rand(0,Math.PI*2);
    }
    draw(t){
      this.x += this.vx + Math.sin(t/1400+this.phase)*0.15;
      this.y += this.vy;
      if(this.y < -20) this.reset(), this.y = innerHeight+20;
      if(this.x<-20||this.x>innerWidth+20) this.reset();
      const a = 0.4+0.5*Math.sin(t/500+this.phase);
      ctx.beginPath();
      ctx.arc(this.x*DPR,this.y*DPR,this.r*DPR*2.2,0,Math.PI*2);
      ctx.fillStyle = `rgba(${this.hue},${a*0.15})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(this.x*DPR,this.y*DPR,this.r*DPR,0,Math.PI*2);
      ctx.fillStyle = `rgba(${this.hue},${a})`;
      ctx.fill();
    }
  }

  function heartPath(cx,cy,size){
    ctx.beginPath();
    const s=size;
    ctx.moveTo(cx, cy+s*0.3);
    ctx.bezierCurveTo(cx, cy, cx-s, cy, cx-s, cy+s*0.35);
    ctx.bezierCurveTo(cx-s, cy+s*0.75, cx, cy+s*1.05, cx, cy+s*1.4);
    ctx.bezierCurveTo(cx, cy+s*1.05, cx+s, cy+s*0.75, cx+s, cy+s*0.35);
    ctx.bezierCurveTo(cx+s, cy, cx, cy, cx, cy+s*0.3);
    ctx.closePath();
  }

  class Heart{
    constructor(){this.reset();}
    reset(){
      this.x = rand(0,innerWidth); this.y = innerHeight+rand(0,200);
      this.size = rand(4,11);
      this.vy = rand(.25,.7);
      this.drift = rand(-.4,.4);
      this.phase = rand(0,Math.PI*2);
      this.hue = Math.random()>.5 ? '255,111,181' : '155,93,229';
      this.a = rand(.35,.8);
    }
    draw(t){
      this.y -= this.vy;
      this.x += Math.sin(t/1000+this.phase)*this.drift;
      if(this.y < -30) this.reset();
      ctx.save();
      ctx.translate(this.x*DPR,this.y*DPR);
      ctx.scale(DPR,DPR);
      ctx.fillStyle = `rgba(${this.hue},${this.a})`;
      heartPath(0,0,this.size);
      ctx.fill();
      ctx.restore();
    }
  }

  class Sparkle{
    constructor(){this.reset();}
    reset(){
      this.x = rand(0,innerWidth); this.y = rand(0,innerHeight);
      this.r = rand(.6,1.6);
      this.life = 0; this.max = rand(60,160);
    }
    draw(){
      this.life++;
      if(this.life>this.max) this.reset(), this.life=0;
      const p = this.life/this.max;
      const a = Math.sin(p*Math.PI);
      ctx.beginPath();
      ctx.arc(this.x*DPR,this.y*DPR,this.r*DPR,0,Math.PI*2);
      ctx.fillStyle = `rgba(255,255,255,${a*0.9})`;
      ctx.shadowColor = 'rgba(255,255,255,.9)';
      ctx.shadowBlur = 6*DPR;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  class Petal{
    constructor(){this.reset();}
    reset(){
      this.x = rand(0,innerWidth); this.y = -rand(0,200);
      this.vy = rand(.3,.9); this.vr = rand(-.02,.02);
      this.rot = rand(0,Math.PI*2);
      this.size = rand(5,9);
      this.hue = Math.random()>.5 ? '255,209,102' : '255,111,181';
      this.drift = rand(-.5,.5);
    }
    draw(t){
      this.y += this.vy; this.rot += this.vr;
      this.x += Math.sin(t/900)*this.drift*0.3;
      if(this.y > innerHeight+20) this.reset();
      ctx.save();
      ctx.translate(this.x*DPR,this.y*DPR);
      ctx.rotate(this.rot);
      ctx.scale(DPR,DPR);
      ctx.fillStyle = `rgba(${this.hue},.75)`;
      ctx.beginPath();
      ctx.ellipse(0,0,this.size,this.size*0.55,0,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }

  const pools = {};
  if(wanted.includes('stars')) pools.stars = Array.from({length:140},()=>new Star());
  if(wanted.includes('fireflies')) pools.fireflies = Array.from({length:26},()=>new Firefly());
  if(wanted.includes('hearts')) pools.hearts = Array.from({length:22},()=>new Heart());
  if(wanted.includes('sparkles')) pools.sparkles = Array.from({length:70},()=>new Sparkle());
  if(wanted.includes('petals')) pools.petals = Array.from({length:30},()=>new Petal());

  function loop(t){
    ctx.clearRect(0,0,W,H);
    Object.values(pools).forEach(pool=> pool.forEach(p=> p.draw(t)));
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---------- scroll reveal ----------
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){ en.target.classList.add('in'); }
    });
  }, {threshold:.2});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

  // expose a burst function for confetti-style hearts/sparkle bursts on click
  window.NISTHA_burst = function(x,y,count=40,kind='hearts'){
    for(let i=0;i<count;i++){
      const el = document.createElement('div');
      el.className = 'burst-particle burst-'+kind;
      el.style.left = x+'px'; el.style.top = y+'px';
      const angle = Math.random()*Math.PI*2;
      const dist = 60+Math.random()*220;
      el.style.setProperty('--dx', Math.cos(angle)*dist+'px');
      el.style.setProperty('--dy', Math.sin(angle)*dist+'px');
      el.style.setProperty('--rot', (Math.random()*720-360)+'deg');
      el.style.animationDuration = (0.9+Math.random()*0.9)+'s';
      document.body.appendChild(el);
      setTimeout(()=>el.remove(), 2000);
    }
  };
})();
