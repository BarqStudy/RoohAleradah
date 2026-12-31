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
  $('.grid').replaceChildren(...rows.map(([title,icon,description])=>{
    const button=document.createElement('button')
    button.className='card'
    const art=document.createElement('i')
    art.className=icon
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
      show(title,art.cloneNode(),text,ask)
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
