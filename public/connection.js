// Only the Supabase project URL and its public publishable key belong here.
const projectURL='https://cpynbedgchfdqrupabjy.supabase.co'
const publishableKey='sb_publishable_rF982AFfUM6-by6oqKmlDg_JtROWxf1'
const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(projectURL) && publishableKey.startsWith('sb_publishable_')
async function request(path,data,token){
  if(!configured) throw Error('Not configured')
  const headers={apikey:publishableKey,'Content-Type':'application/json'}
  if(token) headers.Authorization='Bearer '+token
  const result=await fetch(projectURL+path,{
    method:'POST',headers,body:JSON.stringify(data),cache:'no-store',
    referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)
  })
  if(!result.ok) throw Object.assign(Error('Request failed'),{status:result.status})
  return result.status===204?null:result.json()
}
const rpc=(name,data={},token)=>request('/rest/v1/rpc/rooh_'+name,data,token)
