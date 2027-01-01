const $=s=>document.querySelector(s)
const login=$('#login'),desk=$('#desk'),notice=$('#notice'),records=$('#records')
let token,page=0,timer
function lock(){
  clearTimeout(timer)
  token=null
  desk.hidden=true
  records.replaceChildren()
  login.hidden=false
  login.reset()
}
function logout(){
  if(token)request('/auth/v1/logout?scope=local',{},token).catch(()=>{})
  lock()
  notice.textContent=''
}
window.addEventListener('pagehide',logout)
function el(tag,text='',className=''){
  const node=document.createElement(tag)
  node.textContent=text
  node.className=className
  return node
}
const dateOf=value=>new Date(value).toLocaleString('ar-SA-u-ca-gregory',{timeZone:'Asia/Riyadh',dateStyle:'medium',timeStyle:'short'})
const message=reason=>'السلام عليكم، نشكر لكم ثقتكم بمركز روح الإرادة للرعاية النهارية. نعتذر عن عدم قبول طلب التسجيل حاليًا.\nالسبب هو '+reason+'\nلأي استفسار يسعدنا تواصلكم معنا.'
function row(item,enabled){
  const panel=el('details'), title=el('summary'), fields=el('dl'), actions=el('div','','actions')
  const state=item.reason?'مرفوض':item.contacted_at?'تم التواصل':'جديد'
  title.append(el('strong',item.student),el('small',dateOf(item.created_at)),el('span',state,item.reason?'red':'badge'))
  function field(label,value){
    const box=el('div')
    box.append(el('dt',label),el('dd',String(value)))
    fields.append(box)
  }
  field('اسم الطالب/ة',item.student)
  field('العمر بالسنوات',item.age)
  field('جوال ولي الأمر',item.phone)
  field('الموقع',item.area)
  field('التشخيص',item.diagnosis)
  field('تاريخ الطلب',dateOf(item.created_at))
  if(item.contacted_at)field('تاريخ التواصل',dateOf(item.contacted_at))
  if(item.reason)field('تاريخ الرفض',dateOf(item.rejected_at))
  panel.append(title,fields,el('small','رقم الطلب · '+item.id),actions)
  const error=el('p','','feedback')
  error.setAttribute('role','status')
  const chat='https://wa.me/966'+item.phone.slice(1)
  function whatsapp(label,text){
    const link=el('a',label,'primary')
    link.href=chat+(text?'?text='+encodeURIComponent(text):'')
    link.target='_blank'
    link.rel='noopener noreferrer'
    return link
  }
  const call=el('a','اتصال بولي الأمر')
  call.href='tel:'+item.phone
  actions.append(whatsapp('واتساب'),call)
  function redraw(data){
    const next=row({...item,...data},enabled)
    next.open=true
    panel.replaceWith(next)
  }
  const done=el("button","تأكيد إتمام التواصل")
  if(!item.contacted_at){
    done.onclick=async()=>{
      done.disabled=true
      try{
        if(await rpc('contact',{request_id:item.id},token)!==true)throw Error()
        redraw({contacted_at:new Date().toISOString()})
      }catch{done.disabled=false;error.textContent='تعذّر تحديث الحالة. حدّث الطلبات وحاول مجددًا.'}
    }
    actions.append(done)
  }
  if(item.reason){
    const decision=el('section','','decision')
    decision.append(el('strong','رسالة الرفض'),el('p',message(item.reason)),
      whatsapp('فتح رسالة الرفض في واتساب',message(item.reason)),
      el('small','اضغط إرسال داخل واتساب. حفظ القرار لا يرسل الرسالة تلقائيًا.'))
    panel.append(decision)
  }else{
    const reject=el('button','رفض الطلب','red')
    actions.append(reject)
    const form=el('form','','decision')
    form.hidden=true
    const label=el('label','سبب الرفض الذي سيظهر لولي الأمر')
    const reason=el('textarea')
    reason.required=true
    reason.maxLength=400
    reason.minLength=3
    reason.placeholder='اكتب السبب دون تضمين أي بيانات طبية أو شخصية'
    label.append(reason)
    const preview=el('p'), save=el('button','تأكيد الرفض وحفظ السبب','red'), cancel=el('button','إلغاء')
    cancel.type='button'
    const buttons=el('div','','actions')
    buttons.append(save,cancel)
    form.append(label,el('strong','معاينة رسالة واتساب'),preview,buttons)
    panel.append(form)
    reason.oninput=()=>{
      preview.textContent=message(reason.value.trim()||'…')
      save.disabled=reason.value.trim().length<3
    }
    reject.onclick=()=>{
      if(!enabled){error.textContent='يحتاج حفظ الرفض إلى تشغيل تحديث قاعدة البيانات الخاص بالرفض.';return}
      form.hidden=false
      done.disabled=reject.disabled=true
      reason.oninput()
      reason.focus()
    }
    cancel.onclick=()=>{form.hidden=true;done.disabled=reject.disabled=false;error.textContent='';reject.focus()}
    form.onsubmit=async e=>{
      e.preventDefault()
      const explanation=reason.value.trim()
      if(explanation.length<3||save.disabled)return
      save.disabled=cancel.disabled=reason.disabled=true
      try{
        const stamp=await rpc('reject',{application_id:item.id,explanation},token)
        if(!stamp)throw Error()
        redraw({reason:explanation,rejected_at:stamp})
      }catch{
        save.disabled=cancel.disabled=reason.disabled=false
        error.textContent='تعذّر تأكيد الرفض. حدّث الطلبات للتحقق من الحالة قبل المحاولة مجددًا.'
      }
    }
  }
  panel.append(error)
  return panel
}
async function load(number){
  const session=token
  let items,enabled=true
  try{
    items=await rpc('decisions',{page_number:number},session)
  }catch(err){
    if(err.status!==404||session!==token)throw err
    enabled=false
    items=await rpc('inbox',{page_number:number},session)
  }
  if(!session||session!==token)return
  records.replaceChildren(...items.map(item=>row(item,enabled)))
  page=number
  login.hidden=true
  desk.hidden=false
  notice.textContent=items.length?'الصفحة '+(page+1):'لا توجد طلبات في هذه الصفحة.'
  $('#before').disabled=!page
  $('#after').disabled=items.length<25
}
login.onsubmit=async e=>{
  e.preventDefault()
  $('#login button').disabled=true
  notice.textContent='جارٍ التحقق من الصلاحيات…'
  try{
    const session=await request('/auth/v1/token?grant_type=password',{email:$('#email').value,password:$('#password').value})
    token=session.access_token
    login.reset()
    if(!token)throw Error()
    timer=setTimeout(logout,15*60*1000)
    await load(0)
  }catch{lock();notice.textContent='تعذّر الدخول. تحقق من الحساب وصلاحية الإدارة.'}
  finally{$('#login button').disabled=!configured}
}
if(configured){$('#login button').disabled=false;notice.textContent=''}
$('#logout').onclick=logout
for(const [id,offset] of [['refresh',0],['before',-1],['after',1]]){
  $('#'+id).onclick=()=>load(offset===0?0:page+offset).catch(()=>{lock();notice.textContent='تعذّر تحديث الطلبات. سجّل الدخول مجددًا.'})
}
