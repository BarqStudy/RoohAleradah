const $ = selector => document.querySelector(selector)
const nav=$('nav')
const siteHeader=$("header")
function updateHeader(){siteHeader.classList.toggle("scrolled",scrollY>48)}
window.addEventListener("scroll",updateHeader,{passive:true})
updateHeader()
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
const keys=['movement','daily','speech','family','psychology','skills','play','behavior']
const icons=['person-standing','hand-heart','messages-square','users-round','brain','briefcase-business','blocks','heart-handshake']
const gallery=$('.grid')
function element(tag,text,cls){
  const node=document.createElement(tag)
  if(text) node.textContent=text
  if(cls) node.className=cls
  return node
}
function photo(key){
  const i=keys.indexOf(key)
  const pic=element('div','','scene')
  pic.setAttribute('aria-hidden','true')
  pic.style.backgroundPosition=(i%4*100/3)+'% '+(i>=4?100:0)+'%'
  return pic
}
$('#showAll').onclick=()=>{
  const expanded=gallery.classList.toggle('expanded')
  $('#showAll').textContent=expanded?'عرض مختصر':'عرض الكل'
  $('#showAll').setAttribute('aria-expanded',expanded)
  $('.galleryNav').hidden=expanded
  syncGallery()
}
function syncGallery(){
  const end=gallery.scrollWidth-gallery.clientWidth
  const at=Math.abs(gallery.scrollLeft)
  $('#prev').disabled=at<2
  $('#next').disabled=at>=end-2
  $('progress').value=end?1+7*at/end:8
}
const appear=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting) continue
    target.classList.add('arrived')
    appear.unobserve(target)
  }
})
function watchCards(){
  document.querySelectorAll('.service:not(.arrived)').forEach(card=>appear.observe(card))
}
function render(rows){
  if(!rows.length){gallery.textContent='لا توجد خدمات للعرض حاليًا.';return}
  $('.indexArt b').textContent=String(rows.length).padStart(2,'0')
  gallery.replaceChildren(...rows.map(([title,icon,description],index)=>{
    const id=keys[icons.indexOf(icon)]
    const tile=element('article','','service')
    const crystal=photo(id)
    crystal.className='crystal'
    tile.style.setProperty('--order',index%4)
    tile.append(crystal,element('small',String(index+1).padStart(2,'0')),element('h3',title),
      element('p',description))
    return tile
  }))
  for(const [selector,direction] of [['#next',-1],['#prev',1]]){
    $(selector).onclick=()=>gallery.scrollBy({left:direction*(gallery.firstChild.offsetWidth+24)})
  }
  watchCards()
  gallery.onscroll=syncGallery
  addEventListener('resize',syncGallery)
  syncGallery()

}
fetch('services.json').then(r=>r.json()).then(render).catch(()=>{
  gallery.textContent='تعذّر تحميل الخدمات. يرجى تحديث الصفحة.'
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
const topics=[...document.querySelectorAll('#faq .topics button')]
topics.forEach(topic=>{
  topic.onclick=()=>{
    for(const button of topics){
      const selected=button===topic
      button.setAttribute('aria-pressed',String(selected))
      document.getElementById(button.getAttribute('aria-controls')).hidden=!selected
    }
    const panel=$('#faq .answerBox')
    if(panel.getBoundingClientRect().bottom>innerHeight){
      panel.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    }
  }
})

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
  document.querySelectorAll('#faq,.benefits,.groupIntro,.deck,.intake,footer .links').forEach(el=>reveal.observe(el))
  const words=tagline.querySelectorAll('span')
  let queued=false
  function paint(){
    const total=document.documentElement.scrollHeight-innerHeight
    $('.readingLine').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/total))+')'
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
    for(const link of nav.children) link.classList.toggle('active',link.hash==='#'+(entry.target.id||'home'))
  }
},{rootMargin:'-10% 0px -55% 0px'})
document.querySelectorAll('.hero,#services,#groups,#highlights,#faq').forEach(el=>visibility.observe(el))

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
  for(const el of document.querySelectorAll('.chapter, footer h2')) entrance.observe(el)
}

// Signed offsets place neighboring cards on opposite sides of the selected category.
const deck=$('.groupList')
const cards=Array.from(deck.children)
let current=0, suppressClick=false
const dots=cards.map((card,index)=>{
  const button=element('button')
  card.onclick=()=>{if(!suppressClick)turn(index)}
  button.setAttribute('aria-label',card.querySelector('h3').textContent)
  button.onclick=()=>turn(index)
  $('#dots').append(button)
  return button
})
function turn(index){
  current=(index+cards.length)%cards.length
  cards.forEach((card,i)=>{
    const depth=(i-current+cards.length)%cards.length
    card.dataset.depth=depth>cards.length/2?depth-cards.length:depth
    card.inert=false
    card.setAttribute('aria-hidden',String(depth!==0))
    dots[i].setAttribute('aria-current',String(depth===0))
  })
  const name=element('span')
  name.className='sr'
  name.textContent=cards[current].querySelector('h3').textContent+'، '
  $('#announcement').replaceChildren(name,cards[current].querySelector('p').cloneNode(true))
}
turn(0)
$('#backCard').onclick=()=>turn(current-1)
$('#forwardCard').onclick=()=>turn(current+1)
deck.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  deck.focus({preventScroll:true})
  turn(current+(e.key==='ArrowRight'?-1:1))
}
let drag=null
deck.addEventListener('dragstart',e=>e.preventDefault())
deck.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  suppressClick=false
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
}
deck.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x
  if(!drag.moved){
    if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-drag.y))return
    deck.setPointerCapture(e.pointerId)
    suppressClick=drag.moved=true
    deck.classList.add('dragging')
  }
  deck.style.setProperty('--dx',Math.max(-140,Math.min(140,dx))+'px')
}
function finishDrag(e){
  if(!drag||drag.id!==e.pointerId)return
  const delta=e.clientX-drag.x
  const change=drag.moved&&Math.abs(delta)>42&&e.type==='pointerup'
  drag=null
  deck.classList.remove('dragging')
  deck.style.removeProperty('--dx')
  if(change)turn(current+(delta>0?1:-1))
}
deck.onpointerup=deck.onpointercancel=finishDrag
deck.onlostpointercapture=e=>{if(e.target===deck) finishDrag(e)}

new IntersectionObserver(([entry])=>{
  entry.target.classList.toggle('nearContact',entry.isIntersecting)
},{rootMargin:'0px 0px -10px 0px'}).observe($('#register'))

const apply=$('#apply')
const availability=$('#availability')
if(configured){
  rpc('ready').then(ready=>{
    if(ready===true){
      availability.textContent='جميع الحقول مطلوبة. تقديم الطلب لا يعني القبول النهائي.'
      apply.querySelector('fieldset').disabled=false
    }
  }).catch(()=>{})
}
const phone=$('#phone')
phone.oninput=()=>phone.setCustomValidity('')
let requestId
apply.oninput=()=>{requestId=null}
apply.onsubmit=async event=>{
  event.preventDefault()
  const fields=apply.querySelector('fieldset')
  if(fields.disabled || !configured)return
  const mobile=phone.value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[ -]/g,'').replace(/^\+?966/,'0')
  if(!/^05\d{8}$/.test(mobile)){
    phone.setCustomValidity('أدخل رقم جوال سعودي يبدأ بـ 05 أو +9665')
    phone.reportValidity()
    return
  }
  fields.disabled=true
  availability.textContent='جارٍ إرسال الطلب…'
  try{
    requestId??=crypto.randomUUID()
    const saved=await rpc('apply',{
      request_id:requestId,student_name:$('#student').value.trim(),mobile,
      location_name:$('#area').value.trim(),assessment:$('#diagnosis').value.trim(),
      years:$('#age').valueAsNumber,guardian_consent:$('.consent input').checked
    })
    if(saved!==true)throw Error('Not confirmed')
    apply.reset()
    apply.hidden=availability.hidden=true
    $('#thanks').hidden=false
    $('#thanks').focus()
  }catch{
    availability.textContent='تعذّر تأكيد استلام الطلب. حاولوا مرة أخرى أو اتصلوا بالمركز.'
    fields.disabled=false
    availability.scrollIntoView({block:"nearest"})
  }
}

const tones={services:'#f3f6fa',groups:'#eef3f8',highlights:'#eff4f8',register:'#eff4f8',faq:'#f4f7fa'}
const sections=[...document.querySelectorAll('main > *,footer')]
const theme=new IntersectionObserver(entries=>{
  for(const entry of entries){
    entry.target.classList.toggle('inView',entry.isIntersecting)
    if(entry.isIntersecting)document.body.style.backgroundColor=tones[entry.target.id] || '#f2f6fa'
  }
},{rootMargin:'-44% 0px -44% 0px'})
sections.forEach(section=>theme.observe(section))

const benefits=[...document.querySelectorAll('.benefits button')]
const pins=[...document.querySelectorAll('.campus button')]
function highlightBenefit(index){
  pins.forEach((pin,i)=>{
    for(const control of [pin,benefits[i]])control.setAttribute('aria-pressed',String(i===index))
  })
}
benefits.forEach((card,i)=>{
  card.id='benefit-'+i
  card.dataset.pin=pins[i].textContent
  pins[i].setAttribute('aria-controls',card.id)
  card.onclick=()=>highlightBenefit(i)
  pins[i].onclick=()=>{
    highlightBenefit(i)
    if(card.getBoundingClientRect().bottom>innerHeight)card.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
  }
})
highlightBenefit(0)
