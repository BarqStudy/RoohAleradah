const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const content = $('#content')
function show(title,...nodes){
  $('#title').textContent=title
  content.replaceChildren(...nodes)
  if(!dialog.open) dialog.showModal()
  content.querySelector('a,button')?.focus()
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover')) dialog.close()}
function chat(subject=''){
  show('اختر رقم واتساب', ...['0531212069','0530442644'].map(phone=>{
    const link=document.createElement('a')
    link.href='https://wa.me/966'+phone.slice(1)+(typeof subject==='string' && subject ? '?text='+encodeURIComponent(subject==='registration'?'السلام عليكم، أود الاستفسار عن التسجيل والمقاعد المتاحة.':'السلام عليكم، أود الاستفسار عن خدمة '+subject) : '')
    link.className='btn'
    link.textContent=phone
    return link
  }))
}
document.querySelectorAll('[data-chat]').forEach(el=>el.onclick=()=>chat(el.dataset.chat))
const nav=$('nav')
$('#navToggle').onclick=()=>$('#navToggle').setAttribute('aria-expanded',nav.classList.toggle('open'))
nav.onclick=()=>{
  nav.classList.remove('open')
  $('#navToggle').setAttribute('aria-expanded','false')
}
function highlight(){
  for(const link of nav.children) link.classList.toggle('active',link.hash===(location.hash||'#home'))
}
window.onhashchange=highlight
highlight()
function render(rows){
  if(!rows.length){ $('.grid').textContent='لا توجد خدمات للعرض حاليًا.'; return }
  $('.indexArt b').textContent=String(rows.length).padStart(2,'0')
  $('.grid').replaceChildren(...rows.map(([title,icon,description],index)=>{
    const button=document.createElement('button')
    button.className='card'
    const art=document.createElement('i')
    const paths={
      'person-standing':'M12 48Q12 20 40 20T68 48M22 48Q22 30 40 30T58 48M32 48A8 8 0 0 1 48 48M10 58H70',
      'hand-heart':'M12 32L40 16L68 32L40 48ZM12 43L40 59L68 43M12 54L40 70L68 54',
      'messages-square':'M12 36V44M21 26V54M30 16V64M39 32V48M48 21V59M57 26V54M66 36V44',
      'users-round':'M10 60A20 20 0 1 1 50 60ZM30 60A20 20 0 1 1 70 60ZM30 23a10 10 0 1 0 0 .1M50 23a10 10 0 1 0 0 .1',
      'brain':'M40 40C-12 -28 0 108 40 40C80 -28 92 108 40 40C-28 0 108 -12 40 40C-28 80 108 92 40 40',
      'briefcase-business':'M10 62V44H28V28H46V12H64V62ZM28 44V62M46 28V62',
      'blocks':'M10 40L25 14L40 40ZM12 46H36V70H12ZM44 30a13 13 0 1 0 0 -.1M44 70V46H68V70Z',
      'heart-handshake':'M40 8V72M8 40H72M17 17L63 63M17 63L63 17M20 40A20 20 0 1 0 60 40A20 20 0 1 0 20 40'
    }
    art.innerHTML='<svg viewBox="0 0 80 80"><path d="'+paths[icon]+'"/></svg>'
    const number=document.createElement('small')
    number.textContent='0'+(index+1)
    number.setAttribute('aria-hidden','true')
    button.append(number)
    art.setAttribute('aria-hidden','true')
    button.append(art)
    button.append(title)
    button.insertAdjacentHTML('beforeend','<svg><use href="icons.svg#arrow-left"/></svg>')
    button.onclick=()=>{
      const text=document.createElement('p')
      text.textContent=description
      const ask=document.createElement('button')
      ask.className='btn'
      ask.textContent='استفسر عبر واتساب'
      ask.onclick=()=>chat(title)
      show(title,art.cloneNode(true),text,ask)
    }
    return button
  }))
}
fetch('services.json').then(r=>r.json()).then(render).catch(()=>{
  $('.grid').textContent='تعذّر تحميل الخدمات. يرجى تحديث الصفحة.'
})

document.addEventListener('click',e=>{
  if(!e.target.closest('header') && nav.classList.contains('open')) nav.onclick()
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {
    nav.onclick()
    $('#navToggle').focus()
  }
})
document.querySelectorAll('details').forEach(d=>d.name='faq')

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const tagline=$('.promise h2')
if(!reduced.matches && 'IntersectionObserver' in window){
  tagline.innerHTML=tagline.innerHTML.split('<br>').map(line=>
    line.split(' ').map(word=>'<span>'+word+'</span>').join(' ')
  ).join('<br>')
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('shown')
      reveal.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.split,#faq,.card').forEach(el=>reveal.observe(el))
  const words=tagline.querySelectorAll('span')
  let queued=false
  function paint(){
    const progress=(innerHeight*0.9-tagline.getBoundingClientRect().top)/(innerHeight*0.38)
    words.forEach((word,index)=>word.classList.toggle('lit',progress>index/words.length))
    queued=false
  }
  function schedule(){
    if(!queued) requestAnimationFrame(paint)
    queued=true
  }
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  paint()
}
const visibility=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    $('.float').hidden=entry.target.classList.contains('hero')
    for(const link of nav.children) link.classList.toggle('active',link.hash==='#'+(entry.target.id||'home'))
  }
},{rootMargin:'-10% 0px -55% 0px'})
document.querySelectorAll('.hero,#services,#about,#groups,#faq').forEach(el=>visibility.observe(el))

if(!reduced.matches){
  const hero=$('.hero')
  hero.addEventListener('pointermove',event=>{
    const rect=hero.getBoundingClientRect()
    hero.style.setProperty('--mx',(event.clientX-rect.left)/rect.width*100+'%')
    hero.style.setProperty('--my',(event.clientY-rect.top)/rect.height*100+'%')
  })
  const entrance=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('shown')
      entrance.unobserve(entry.target)
    }
  })
  for(const el of document.querySelectorAll('.chapter, .portrait, footer h2')) entrance.observe(el)
}
