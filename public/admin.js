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
function row(item){
  const panel=document.createElement('details')
  const title=document.createElement('summary')
  const date=new Date(item.created_at).toLocaleString('ar-SA',{timeZone:'Asia/Riyadh'})
  title.textContent=[item.student,date,item.contacted_at?'تم التواصل':'جديد'].join(' · ')
  const info=document.createElement('p')
  info.textContent='العمر '+item.age+' · '+item.area+' · '+item.diagnosis
  const call=document.createElement('a')
  call.href='tel:'+item.phone
  call.textContent='اتصال بولي الأمر '+item.phone
  panel.append(title,info,call)
  if(!item.contacted_at){
    const done=document.createElement('button')
    done.className='btn'
    done.textContent='تحديد كطلب تم التواصل معه'
    done.onclick=async()=>{
      done.disabled=true
      try{
        if(await rpc('contact',{request_id:item.id},token)!==true)throw Error()
        await load(page)
      }catch{done.disabled=false;notice.textContent='تعذّر تحديث الحالة.'}
    }
    panel.append(done)
  }
  return panel
}
async function load(number){
  const session=token
  const items=await rpc('inbox',{page_number:number},session)
  if(!session||session!==token)return
  records.replaceChildren(...items.map(row))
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
