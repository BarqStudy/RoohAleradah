const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const content = $('#content')
function show(title,...nodes){
  $('#title').textContent=title
  content.replaceChildren(...nodes)
  if(!dialog.open) dialog.showModal()
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover')) dialog.close()}
function chat(){
  show('اختر رقم واتساب', ...['0531212069','0530442644'].map(phone=>{
    const link=document.createElement('a')
    link.href='https://wa.me/966'+phone.slice(1)
    link.className='btn'
    link.textContent=phone
    return link
  }))
}
document.querySelectorAll('[data-chat]').forEach(el=>el.onclick=chat)
const nav=$('nav')
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',nav.classList.toggle('open'))
nav.onclick=()=>{
  nav.classList.remove('open')
  $('#menu').setAttribute('aria-expanded','false')
}
function highlight(){
  for(const link of nav.children) link.classList.toggle('active',link.hash===(location.hash||'#home'))
}
window.onhashchange=highlight
highlight()
function render(rows){
  $('.grid').replaceChildren(...rows.map(([title,icon,description])=>{
    const button=document.createElement('button')
    button.className='card'
    button.innerHTML='<svg><use href="icons.svg#'+icon+'"/></svg>'
    button.append(title)
    button.onclick=()=>{
      const text=document.createElement('p')
      text.textContent=description
      const ask=document.createElement('button')
      ask.className='btn'
      ask.textContent='استفسر عبر واتساب'
      ask.onclick=chat
      show(title,text,ask)
    }
    return button
  }))
}
fetch('services.json').then(r=>r.json()).then(render).catch(()=>{
  $('.grid').textContent='تعذّر تحميل الخدمات. يرجى تحديث الصفحة.'
})
