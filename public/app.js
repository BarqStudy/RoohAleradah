const $ = selector => document.querySelector(selector)
const dialog=$('dialog')
const whatsapp='https://wa.me/966530442644'
document.querySelectorAll('[data-register]').forEach(button=>button.onclick=()=>dialog.showModal())
$('.close').onclick=()=>dialog.close()
$('#phone').oninput=()=>$('#phone').setCustomValidity('')
function review(active){
  for(const selector of ['#fields','#advance']) $(selector).hidden=active
  for(const selector of ['#review','#send','#edit']) $(selector).hidden=!active
  dialog.classList.toggle('reviewing',active)
  dialog.scrollTop=0
}
$('#edit').onclick=()=>{review(false);$('#kind').focus()}
dialog.onclose=()=>review(false)
$('form').onsubmit=event=>{
  event.preventDefault()
  const mobile=$('#phone').value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[ -]/g,'')
  if(!/^(?:0|\+?966)5\d{8}$/.test(mobile)){
    $('#phone').setCustomValidity('أدخل رقم جوال سعودي يبدأ بـ 05 أو +9665')
    $('#phone').reportValidity()
    return
  }
  if(!dialog.classList.contains('reviewing')){
    const summary=$('#review dl')
    summary.replaceChildren()
    for(const [label,value] of [['نوع الطلب',$('#kind').value],['مقدّم الطلب',$('#guardian').value.trim()],['الجوال',mobile],['المدينة',$('#city').value.trim()]]){
      summary.append(element('dt',label),element('dd',value))
    }
    review(true)
    $('#edit').focus()
    return
  }
  const message=['السلام عليكم، أرغب في تقديم طلب تسجيل مبدئي',
    'مقدّم الطلب: '+$('#guardian').value.trim(),'الجوال: '+mobile,
    'المدينة: '+$('#city').value.trim(),'الطلب: '+$('#kind').value].join('\n')
  location.assign(whatsapp+'?text='+encodeURIComponent(message))
}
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
const keys=['movement','daily','speech','family','psychology','skills','play','behavior']
const icons=['person-standing','hand-heart','messages-square','users-round','brain','briefcase-business','blocks','heart-handshake']
const gallery=$('.grid')
const names={}
function element(tag,text,cls){
  const node=document.createElement(tag)
  if(text) node.textContent=text
  if(cls) node.className=cls
  return node
}
function link(text,href,cls){
  const a=element('a',text,cls)
  a.href=href
  return a
}
function photo(key){
  const i=keys.indexOf(key)
  const pic=element('div','','scene')
  pic.setAttribute('aria-hidden','true')
  pic.style.backgroundPosition=(i%4*100/3)+'% '+(i>=4?100:0)+'%'
  return pic
}
function drawBlog(scroll){
  const [anchor,key,slug]=location.hash.slice(1).split('/')
  const category=keys.includes(key)?key:''
  const list=$('.stories')
  const filters=$('.filters')
  filters.replaceChildren()
  list.replaceChildren()
  for(const id of ['',...keys]){
    const filter=link(id?names[id]:'الكل',id?'#blog/'+id:'#blog')
    if(id===category) filter.setAttribute('aria-current','true')
    filters.append(filter)
  }
  const matches=posts.filter(([id])=>!category||category===id)
  const selected=matches.find(([id,path])=>category===id && path===slug)
  list.classList.toggle('reading',!!selected)
  for(const [id,path,title,...paragraphs] of selected?[selected]:matches){
    const entry=selected?element('article'):link('','#blog/'+id+'/'+path)
    entry.append(photo(id),element('small',names[id]),element('h3',title))
    if(selected){
      for(const paragraph of paragraphs)entry.append(element('p',paragraph))
      entry.append(link('كل مقالات القسم ←','#blog/'+id))
    }else entry.append(element('span','اقرأ المقال ←'))
    list.append(entry)
  }
  if(!matches.length) list.textContent='لا توجد مقالات في هذا القسم حاليًا.'
  watchCards()
  if(scroll && anchor==='blog'){
    $('#blog').focus({preventScroll:true})
    $('#blog').scrollIntoView()
  }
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
  document.querySelectorAll('.service:not(.arrived),.stories > *:not(.arrived)').forEach(card=>appear.observe(card))
}
function render(rows){
  if(!rows.length){gallery.textContent='لا توجد خدمات للعرض حاليًا.';return}
  $('.indexArt b').textContent=String(rows.length).padStart(2,'0')
  gallery.replaceChildren(...rows.map(([title,icon,description],index)=>{
    const id=keys[icons.indexOf(icon)]
    names[id]=title
    const tile=link('','#blog/'+id,'service')
    const crystal=photo(id)
    crystal.className='crystal'
    tile.style.setProperty('--order',index%4)
    tile.append(crystal,element('small',String(index+1).padStart(2,'0')),element('h3',title),
      element('p',description),element('span','مقالات القسم ←'))
    return tile
  }))
  for(const [selector,direction] of [['#next',-1],['#prev',1]]){
    $(selector).onclick=()=>gallery.scrollBy({left:direction*(gallery.firstChild.offsetWidth+24)})
  }
  watchCards()
  gallery.onscroll=syncGallery
  addEventListener('resize',syncGallery)
  syncGallery()
  drawBlog(true)
  addEventListener('hashchange',()=>{
    if(location.hash.startsWith('#blog')) drawBlog(true)
  })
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
document.querySelectorAll('#faq details').forEach(d=>d.name='faq')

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
  document.querySelectorAll('.split,#faq,.groupIntro,.deck,footer .links').forEach(el=>reveal.observe(el))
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
document.querySelectorAll('.hero,#services,#about,#groups,#blog,#faq').forEach(el=>visibility.observe(el))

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

// The first three layers move together. Only the front card is interactive.
const deck=$('.groupList')
const cards=Array.from(deck.children)
let current=0
const dots=cards.map((card,index)=>{
  const button=element('button')
  button.setAttribute('aria-label',card.querySelector('h3').textContent)
  button.onclick=()=>turn(index)
  $('#dots').append(button)
  return button
})
function turn(index){
  current=(index+cards.length)%cards.length
  cards.forEach((card,i)=>{
    const depth=(i-current+cards.length)%cards.length
    card.dataset.depth=Math.min(3,depth)
    card.inert=depth!==0
    dots[i].setAttribute('aria-current',String(depth===0))
  })
  $('#announcement').textContent=(current+1)+' من '+cards.length+'، '+dots[current].getAttribute('aria-label')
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
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
}
deck.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x
  if(!drag.moved){
    if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-drag.y))return
    deck.setPointerCapture(e.pointerId)
    drag.moved=true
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
