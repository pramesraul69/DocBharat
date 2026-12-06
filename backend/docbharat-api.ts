const headers = {
  "content-type":"application/json; charset=utf-8","cache-control":"no-store",
  "access-control-allow-origin":"*",
  "access-control-allow-methods":"GET, POST, PATCH, DELETE, OPTIONS",
  "access-control-allow-headers":"content-type, authorization"
};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
const env=(n:string)=>(Bun.env[n]||"").trim();
const base=()=>env("SUPABASE_URL").replace(/\/+$/,"");
const key=()=>env("SUPABASE_SERVICE_ROLE_KEY");
const db=async(path:string,init:RequestInit={})=>{
 if(!base()||!key())throw new Error("database_not_configured");
 return fetch(base()+"/rest/v1/"+path,{...init,headers:{apikey:key(),Authorization:"Bearer "+key(),"Content-Type":"application/json",Prefer:"return=representation",...(init.headers||{})},signal:AbortSignal.timeout(10000)});
};
const rows=async(path:string)=>{const r=await db(path);if(!r.ok)throw new Error("database_error");return await r.json() as any[]};
const write=async(path:string,method:string,body:any)=>{const r=await db(path,{method,body:JSON.stringify(body)});if(!r.ok)throw new Error("database_error");return await r.json() as any[]};
const randomToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,"0")).join("");
const sha=async(v:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)))).map(x=>x.toString(16).padStart(2,"0")).join("");
const hashOtp=async(otp:string,id:string)=>{
 const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(env("OTP_HASH_SECRET")),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(id+":"+otp)))).map(x=>x.toString(16).padStart(2,"0")).join("");
};
async function sendWhatsApp(phone:string,otp:string){
 const token=env("WHATSAPP_ACCESS_TOKEN"),phoneId=env("WHATSAPP_PHONE_NUMBER_ID");
 const template=env("WHATSAPP_OTP_TEMPLATE")||"docbharat_otp",language=env("WHATSAPP_TEMPLATE_LANGUAGE")||"en_US",version=env("WHATSAPP_API_VERSION")||"v27.0";
 if(!token||!phoneId)throw new Error("whatsapp_provider_not_configured");
 const r=await fetch("https://graph.facebook.com/"+version+"/"+phoneId+"/messages",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({messaging_product:"whatsapp",recipient_type:"individual",to:phone.replace(/^\+/,""),type:"template",template:{name:template,language:{code:language},components:[{type:"body",parameters:[{type:"text",text:otp}]},{type:"button",sub_type:"url",index:"0",parameters:[{type:"text",text:otp}]}]}}),signal:AbortSignal.timeout(10000)});
 const d=await r.json() as any;
 if(!r.ok||!Array.isArray(d.messages)||!d.messages.length){const err:any=new Error("whatsapp_delivery_failed");err.providerCode=Number(d?.error?.code)||null;err.providerSubcode=Number(d?.error?.error_subcode)||null;throw err;}
}
type Actor={id:string;role:string;name:string|null;phone:string|null;email:string|null;doctorId?:string};
async function auth(req:Request):Promise<Actor>{
 const token=(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"").trim();if(!/^[a-f0-9]{64}$/i.test(token))throw new Error("unauthorized");
 const hash=await sha(token),s=await rows("user_sessions?select=user_id,expires_at,revoked_at&token_hash=eq."+hash+"&limit=1");
 if(!s[0]||s[0].revoked_at||new Date(s[0].expires_at).getTime()<Date.now())throw new Error("unauthorized");
 const u=(await rows("users?select=id,role,name,phone,email,is_active&id=eq."+s[0].user_id+"&limit=1"))[0];
 if(!u||!u.is_active)throw new Error("unauthorized");
 const a:Actor={id:u.id,role:u.role,name:u.name,phone:u.phone,email:u.email};
 if(a.role==="DOCTOR"){const d=(await rows("doctors?select=id&user_id=eq."+a.id+"&limit=1"))[0];if(d)a.doctorId=d.id;}
 return a;
}
const requireRole=(a:Actor,...roles:string[])=>{if(!roles.includes(a.role))throw new Error("forbidden")};
const doctorOwned=async(a:Actor)=>{requireRole(a,"DOCTOR");if(!a.doctorId)throw new Error("doctor_profile_missing");return a.doctorId;};
const json=async(req:Request)=>{try{return await req.json() as any}catch{throw new Error("invalid_json")}};
const safeErr=(e:any)=>{const m=String(e?.message||"request_failed");const allowed=["unauthorized","forbidden","invalid_json","database_error","doctor_profile_missing","invalid_input","not_found","delete_blocked_history","deactivate_first","slot_already_booked","outside_working_hours","doctor_unavailable","clinic_required","clinic_not_found","slot_in_past","whatsapp_provider_not_configured","whatsapp_delivery_failed","please_wait_before_resending","too_many_attempts","code_expired_or_invalid","incorrect_code","name_required","invalid_contact","invalid_channel","otp_service_not_configured","account_not_found","account_already_exists","wrong_portal","account_disabled","role_change_not_allowed","invalid_channel","booking_failed","application_exists","file_too_large","unsupported_file","file_too_large","not_cancellable","payment_refund_required","review_reason_required","already_reviewed"];return allowed.includes(m)?m:"request_failed";};
async function handle(req:Request):Promise<Response>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 const url=new URL(req.url),path=url.pathname;
 if(req.method==="GET"&&["/","/health/live","/health/live/"].includes(path))return reply({service:"DocBharat API",status:"online",check:"live",timestamp:new Date().toISOString()});
 if(req.method==="GET"&&["/health","/health/"].includes(path)){try{const r=await db("users?select=id&limit=1");return reply({status:r.ok?"online":"degraded",database:r.ok?"connected":"query_failed"},r.ok?200:503)}catch{return reply({status:"degraded",database:"unreachable"},503)}}
 if(req.method==="POST"&&path==="/auth/otp/request"){
  const b=await json(req),raw=String(b.contact||"").trim(),mode=String(b.mode||"");
  const contact=raw.replace(/[\s()-]/g,"");
  if(!/^\+91[6-9]\d{9}$/.test(contact)||!["login","signup"].includes(mode))return reply({error:"invalid_input"},400);
  if(!env("OTP_HASH_SECRET"))return reply({error:"otp_service_not_configured"},503);
  try{
   const existing=(await rows("users?select=id,is_active&phone=eq."+encodeURIComponent(contact)+"&limit=1"))[0];
   if(existing&&!existing.is_active)return reply({error:"account_disabled"},403);
   if(mode==="login"&&!existing)return reply({error:"account_not_found"},404);
   if(mode==="signup"&&existing)return reply({error:"account_already_exists"},409);
   const recent=await rows("otp_challenges?select=id&phone=eq."+encodeURIComponent("WhatsApp:"+contact)+"&created_at=gte."+encodeURIComponent(new Date(Date.now()-60000).toISOString()));
   if(recent.length)return reply({error:"please_wait_before_resending"},429);
   const otp=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,"0"),id=crypto.randomUUID();
   const ins=await write("otp_challenges","POST",{id,phone:"WhatsApp:"+contact,otp_hash:await hashOtp(otp,id),expires_at:new Date(Date.now()+300000).toISOString(),attempts:0});
   if(!ins.length)throw new Error("database_error");
   try{await sendWhatsApp(contact,otp)}catch(e){await write("otp_challenges?id=eq."+id,"PATCH",{consumed_at:new Date().toISOString()});throw e}
   return reply({ok:true,challengeId:id,expiresIn:300,message:"WhatsApp OTP sent"});
  }catch(e){const m=safeErr(e),providerCode=Number((e as any)?.providerCode)||null,providerSubcode=Number((e as any)?.providerSubcode)||null;return reply({error:m,...(providerCode?{providerCode}:{}),...(providerSubcode?{providerSubcode}:{})},m==="please_wait_before_resending"?429:503)}
 }
 if(req.method==="POST"&&path==="/auth/otp/verify"){
  const b=await json(req),id=String(b.challengeId||""),otp=String(b.otp||""),signupName=String(b.name||"").trim(),mode=String(b.mode||"");
  if(!/^[0-9a-f-]{36}$/i.test(id)||!/^\d{6}$/.test(otp)||signupName.length>100||!["login","signup"].includes(mode))return reply({error:"invalid_input"},400);
  try{
   if(!signupName||signupName.length<2){
    const pending=(await rows("otp_challenges?select=phone&id=eq."+id+"&limit=1"))[0];
    if(!pending)return reply({error:"code_expired_or_invalid"},400);
    const [pendingChannel,pendingContact]=String(pending.phone||"").split(":",2);
    const existing=pendingChannel==="WhatsApp"&&pendingContact
      ?(await rows("users?select=id&phone=eq."+encodeURIComponent(pendingContact)+"&limit=1"))[0]
      :null;
    if(!existing&&signupName.length<2)return reply({error:"name_required"},400);
   }
   const candidateHash=await hashOtp(otp,id);
   const verifyResponse=await db("rpc/docbharat_verify_otp",{method:"POST",body:JSON.stringify({p_challenge_id:id,p_candidate_hash:candidateHash})});
   if(!verifyResponse.ok)throw new Error("database_error");
   const verification=await verifyResponse.json() as any;
   if(!verification?.ok){
    const reason=String(verification?.reason||"code_expired_or_invalid");
    const status=reason==="too_many_attempts"?429:400;
    return reply({error:safeErr({message:reason})},status);
   }
   const [channel,contact]=String(verification.channel_contact||"").split(":",2);
   if(channel!=="WhatsApp"||!/^\+91[6-9]\d{9}$/.test(contact||""))return reply({error:"invalid_channel"},400);
   let user=(await rows("users?select=id,role,name,phone,email,is_active&phone=eq."+encodeURIComponent(contact)+"&limit=1"))[0];
   if(user&&!user.is_active)return reply({error:"account_disabled"},403);
   if(mode==="login"&&!user)return reply({error:"account_not_found"},404);
   if(mode==="signup"&&user)return reply({error:"account_already_exists"},409);
   if(!user){
    if(signupName.length<2)return reply({error:"name_required"},400);
    const ownerPhone=env("OWNER_WHATSAPP_PHONE").replace(/[\s()-]/g,"");
    let role="PATIENT";
    let invitation:any=null;
    if(ownerPhone&&contact===ownerPhone){
     const owners=await rows("users?select=id&role=eq.OWNER&limit=1");
     if(!owners.length)role="OWNER";
    }
    if(role==="PATIENT"){
     invitation=(await rows("staff_invitations?select=id,name,role,invited_by&phone=eq."+encodeURIComponent(contact)+"&accepted_at=is.null&revoked_at=is.null&expires_at=gt."+encodeURIComponent(new Date().toISOString())+"&limit=1"))[0]||null;
     if(invitation)role=invitation.role;
    }
    try{
     user=(await write("users","POST",{role,phone:contact,phone_verified_at:new Date().toISOString(),name:invitation?.name||signupName,is_active:true}))[0];
     if(invitation){await write("staff_invitations?id=eq."+invitation.id,"PATCH",{accepted_at:new Date().toISOString()});if(invitation.role==="STAFF"){const inviter=(await rows("users?select=id,role&id=eq."+encodeURIComponent(invitation.invited_by)+"&limit=1"))[0];if(inviter?.role==="MANAGER")await write("manager_staff_assignments","POST",{manager_id:inviter.id,staff_id:user.id,is_active:true});}}
    }catch(e){
     // A concurrent first-owner signup can lose the unique OWNER race; never grant a second owner.
     user=(await rows("users?select=id,role,name,phone,email,is_active&phone=eq."+encodeURIComponent(contact)+"&limit=1"))[0];
     if(!user)throw e;
    }
   }else{
    await write("users?id=eq."+user.id,"PATCH",{phone_verified_at:new Date().toISOString()});
   }
   // Signup creates the account only. A separate Login OTP is required to create a session.
   if(mode==="signup")return reply({ok:true,verified:true,accountCreated:true,user:{id:user.id,role:user.role,name:user.name,phone:user.phone,email:user.email}},201);
   const token=randomToken(),expires=new Date(Date.now()+7*86400000).toISOString();
   await write("user_sessions","POST",{user_id:user.id,token_hash:await sha(token),expires_at:expires});
   return reply({ok:true,verified:true,accessToken:token,expiresAt:expires,user:{id:user.id,role:user.role,name:user.name,phone:user.phone,email:user.email}});
  }catch(e){return reply({error:safeErr(e)},503)}
 }
 try{
  const a=await auth(req);
  if(req.method==="POST"&&path==="/staff/users/role-change/request"){
   requireRole(a,"OWNER","MANAGER");
   const b=await json(req),raw=String(b.phone||"").replace(/[\s()-]/g,""),local=raw.replace(/^\+91/,""),role=String(b.role||"");
   if(!/^[6-9]\d{9}$/.test(local)||!["STAFF","MANAGER"].includes(role))throw new Error("invalid_input");
   if(a.role==="MANAGER"&&role!=="STAFF")throw new Error("forbidden");
   const phone="+91"+local;
   const target=(await rows("users?select=id,role,is_active&phone=eq."+encodeURIComponent(phone)+"&limit=1"))[0];
   if(!target)throw new Error("account_not_found");
   if(target.role!=="PATIENT")throw new Error("role_change_not_allowed");
   if(!target.is_active)throw new Error("account_disabled");
   const recent=await rows("otp_challenges?select=id&phone=eq."+encodeURIComponent("WhatsApp:"+phone)+"&created_at=gte."+encodeURIComponent(new Date(Date.now()-60000).toISOString()));
   if(recent.length)return reply({error:"please_wait_before_resending"},429);
   const otp=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,"0"),id=crypto.randomUUID();
   const ins=await write("otp_challenges","POST",{id,phone:"WhatsApp:"+phone,otp_hash:await hashOtp(otp,id),expires_at:new Date(Date.now()+300000).toISOString(),attempts:0});
   if(!ins.length)throw new Error("database_error");
   try{await sendWhatsApp(phone,otp)}catch(e){await write("otp_challenges?id=eq."+id,"PATCH",{consumed_at:new Date().toISOString()});throw e}
   return reply({ok:true,challengeId:id,expiresIn:300,message:"WhatsApp OTP sent to existing account number"});
  }
  if(req.method==="POST"&&path==="/staff/users/role-change/verify"){
   requireRole(a,"OWNER","MANAGER");
   const b=await json(req),id=String(b.challengeId||""),otp=String(b.otp||""),phone=String(b.phone||"").replace(/[\s()-]/g,""),local=phone.replace(/^\+91/,""),role=String(b.role||"");
   if(!/^[0-9a-f-]{36}$/i.test(id)||!/^\d{6}$/.test(otp)||!/^[6-9]\d{9}$/.test(local)||!["STAFF","MANAGER"].includes(role))throw new Error("invalid_input");
   if(a.role==="MANAGER"&&role!=="STAFF")throw new Error("forbidden");
   const normalized="+91"+local, candidateHash=await hashOtp(otp,id);
   const vr=await db("rpc/docbharat_verify_otp",{method:"POST",body:JSON.stringify({p_challenge_id:id,p_candidate_hash:candidateHash})});
   if(!vr.ok)throw new Error("database_error");
   const verification=await vr.json() as any;
   if(!verification?.ok)return reply({error:safeErr({message:verification?.reason||"code_expired_or_invalid"})},verification?.reason==="too_many_attempts"?429:400);
   const [channel,contact]=String(verification.channel_contact||"").split(":",2);
   if(channel!=="WhatsApp"||contact!==normalized)throw new Error("invalid_channel");
   const target=(await rows("users?select=id,role,is_active&phone=eq."+encodeURIComponent(normalized)+"&limit=1"))[0];
   if(!target)throw new Error("account_not_found");
   if(target.role!=="PATIENT"||!target.is_active)throw new Error("role_change_not_allowed");
   const updated=(await write("users?id=eq."+encodeURIComponent(target.id),"PATCH",{role,phone_verified_at:new Date().toISOString(),updated_at:new Date().toISOString()}))[0];
   if(role==="STAFF"&&a.role==="MANAGER"&&!(await rows("manager_staff_assignments?select=id&manager_id=eq."+encodeURIComponent(a.id)+"&staff_id=eq."+encodeURIComponent(target.id)+"&is_active=eq.true&limit=1")).length)await write("manager_staff_assignments","POST",{manager_id:a.id,staff_id:target.id,is_active:true});
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:"USER_ROLE_CHANGED",target_type:"user",target_id:target.id,metadata:{from:"PATIENT",to:role,verification:"WHATSAPP_OTP"}});
   return reply({ok:true,user:{id:updated.id,role:updated.role},message:"Account role updated"});
  }
  if(req.method==="POST"&&path.startsWith("/staff/users/")&&path.endsWith("/deactivate")){
   requireRole(a,"OWNER","MANAGER");const targetId=decodeURIComponent(path.slice("/staff/users/".length,-"/deactivate".length));if(!targetId||targetId===a.id)throw new Error("invalid_input");
   const target=(await rows("users?select=id,role,is_active,phone&id=eq."+encodeURIComponent(targetId)+"&limit=1"))[0];if(!target||!["MANAGER","STAFF"].includes(target.role)||String(target.phone||"").startsWith("archived:"))throw new Error("not_found");
   if(a.role==="MANAGER"&&(target.role!=="STAFF"||!(await rows("manager_staff_assignments?select=id&manager_id=eq."+encodeURIComponent(a.id)+"&staff_id=eq."+encodeURIComponent(targetId)+"&is_active=eq.true&limit=1")).length))throw new Error("forbidden");
   if(!target.is_active)return reply({ok:true,user:{id:target.id,is_active:false},message:"Account already deactivated"});
   const changed=(await write("users?id=eq."+encodeURIComponent(targetId),"PATCH",{is_active:false,updated_at:new Date().toISOString()}))[0];if(!changed)throw new Error("database_error");
   await write("user_sessions?user_id=eq."+encodeURIComponent(targetId)+"&revoked_at=is.null","PATCH",{revoked_at:new Date().toISOString()});
   if(target.role==="MANAGER")await write("staff_invitations?invited_by=eq."+encodeURIComponent(targetId)+"&accepted_at=is.null&revoked_at=is.null","PATCH",{revoked_at:new Date().toISOString()});
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:target.role+"_DEACTIVATED",target_type:"user",target_id:targetId,metadata:{role:target.role,to:"DEACTIVATED"}});
   return reply({ok:true,user:{id:changed.id,is_active:changed.is_active},message:"Account deactivated"});
  }
  if(req.method==="DELETE"&&path.startsWith("/staff/users/")&&path.endsWith("/delete")){
   requireRole(a,"OWNER","MANAGER");const targetId=decodeURIComponent(path.slice("/staff/users/".length,-"/delete".length));if(!targetId||targetId===a.id)throw new Error("invalid_input");
   const target=(await rows("users?select=id,role,is_active,phone&id=eq."+encodeURIComponent(targetId)+"&limit=1"))[0];if(!target||!["MANAGER","STAFF"].includes(target.role)||String(target.phone||"").startsWith("archived:"))throw new Error("not_found");
   if(target.is_active)throw new Error("deactivate_first");
   if(a.role==="MANAGER"&&(target.role!=="STAFF"||!(await rows("manager_staff_assignments?select=id&manager_id=eq."+encodeURIComponent(a.id)+"&staff_id=eq."+encodeURIComponent(targetId)+"&is_active=eq.true&limit=1")).length))throw new Error("forbidden");
   if(target.role==="MANAGER"){const children=await rows("manager_staff_assignments?select=staff_id&manager_id=eq."+encodeURIComponent(targetId)+"&is_active=eq.true");const ids=children.map(x=>x.staff_id);const active=ids.length?await rows("users?select=id&id=in.("+ids.map(encodeURIComponent).join(",")+")&is_active=eq.true&limit=1"):[];if(active.length)throw new Error("delete_blocked_history");if(children.length)await write("manager_staff_assignments?manager_id=eq."+encodeURIComponent(targetId),"PATCH",{is_active:false});}
   const refs=[["appointment_slot_holds","patient_id"],["appointment_waitlist","patient_id"],["booking_waitlist","patient_id"],["bookings","patient_id"],["commission_rules","approved_by"],["doctor_applications","user_id"],["doctor_applications","reviewer_id"],["doctors","user_id"],["medical_records","patient_id"],["notifications","user_id"],["payouts","approved_by"],["prescriptions","patient_id"],["reviews","patient_id"],["staff_attendance_records","user_id"],["staff_doctor_assignments","staff_id"],["staff_doctor_assignments","assigned_by"],["staff_invitations","invited_by"],["support_tickets","assigned_to"],["support_tickets","created_by"]];
   for(const [table,column] of refs){if((await rows(table+"?select=*&"+column+"=eq."+encodeURIComponent(targetId)+"&limit=1")).length)throw new Error("delete_blocked_history");}
   await write("user_sessions?user_id=eq."+encodeURIComponent(targetId)+"&revoked_at=is.null","PATCH",{revoked_at:new Date().toISOString()});
   const removed=await db("users?id=eq."+encodeURIComponent(targetId),{method:"DELETE"});if(!removed.ok)throw new Error("database_error");
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:target.role+"_DELETED",target_type:"user",target_id:targetId,metadata:{role:target.role,historyReferences:0}});
   return reply({ok:true,user:{id:targetId},message:"Account deleted"});
  }
  if(req.method==="GET"&&path==="/staff/users"){
   requireRole(a,"OWNER","MANAGER");const roles=a.role==="OWNER"?"MANAGER,STAFF":"STAFF";
   let members=await rows("users?select=id,name,phone,role,created_at,is_active&role=in.("+roles+")&order=role.asc,name.asc&limit=500");members=members.filter(m=>!String(m.phone||"").startsWith("archived:"));
   return reply({users:members});
  }
  if(req.method==="GET"&&path==="/manager/regions"){
   requireRole(a,"OWNER","MANAGER");let f="select=*&order=state.asc,district.asc&limit=500";if(a.role==="MANAGER")f+="&manager_id=eq."+encodeURIComponent(a.id);
   const regions=await rows("manager_regions?"+f),ids=[...new Set(regions.map((x:any)=>x.manager_id))],managers=ids.length?await rows("users?select=id,name,phone&id=in.("+ids.map(encodeURIComponent).join(",")+")"):[];
   return reply({regions:regions.map((x:any)=>({...x,manager:managers.find((u:any)=>u.id===x.manager_id)||null}))});
  }
  if(req.method==="POST"&&path==="/manager/regions"){
   requireRole(a,"OWNER");const b=await json(req),managerId=String(b.managerId||""),state=String(b.state||"").trim(),district=String(b.district||"").trim();
   const manager=(await rows("users?select=id,role,is_active&id=eq."+encodeURIComponent(managerId)+"&limit=1"))[0];if(!manager||manager.role!=="MANAGER"||!manager.is_active||state.length<2)throw new Error("invalid_input");
   const regionFilter="manager_regions?select=id&manager_id=eq."+encodeURIComponent(managerId)+"&state=ilike."+encodeURIComponent(state)+(district?"&district=ilike."+encodeURIComponent(district):"&district=is.null")+"&limit=1";const existing=(await rows(regionFilter))[0];
   if(existing)throw new Error("invalid_input");
   const region=(await write("manager_regions","POST",{manager_id:managerId,state:state.slice(0,100),district:district.slice(0,100)||null}))[0];
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:"MANAGER_REGION_ASSIGNED",target_type:"manager_region",target_id:region.id,metadata:{managerId,state,district}});
   return reply({region},201);
  }
  if(req.method==="DELETE"&&path.startsWith("/manager/regions/")){
   requireRole(a,"OWNER");const id=decodeURIComponent(path.slice("/manager/regions/".length)),region=(await rows("manager_regions?select=id,manager_id,state,district&id=eq."+encodeURIComponent(id)+"&limit=1"))[0];if(!region)throw new Error("not_found");
   const removed=await db("manager_regions?id=eq."+encodeURIComponent(id),{method:"DELETE"});if(!removed.ok)throw new Error("database_error");
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:"MANAGER_REGION_REMOVED",target_type:"manager_region",target_id:id,metadata:{managerId:region.manager_id,state:region.state,district:region.district}});
   return reply({ok:true});
  }
  if(req.method==="GET"&&path==="/staff/doctor-assignments"){
   requireRole(a,"OWNER","MANAGER");
   let items=await rows("staff_doctor_assignments?select=id,staff_id,doctor_id,clinic_id,is_active,created_at&order=created_at.desc&limit=500");
   const staffIds=[...new Set(items.map((x:any)=>x.staff_id))],doctorIds=[...new Set(items.map((x:any)=>x.doctor_id))];
   const staff=staffIds.length?await rows("users?select=id,name,phone&id=in.("+staffIds.map(encodeURIComponent).join(",")+")"):[],docs=doctorIds.length?await rows("doctors?select=id,display_name,specialty&id=in.("+doctorIds.map(encodeURIComponent).join(",")+")"):[];
   return reply({assignments:items.map((x:any)=>({...x,staff:staff.find((u:any)=>u.id===x.staff_id)||null,doctor:docs.find((d:any)=>d.id===x.doctor_id)||null}))});
  }
  if(req.method==="POST"&&path==="/staff/doctor-assignments"){
   requireRole(a,"OWNER","MANAGER");const b=await json(req),staffId=String(b.staffId||""),doctorId=String(b.doctorId||""),clinicId=b.clinicId?String(b.clinicId):null;
   const staff=(await rows("users?select=id,role,is_active&id=eq."+encodeURIComponent(staffId)+"&limit=1"))[0],doctor=(await rows("doctors?select=id,state,district,is_verified&id=eq."+encodeURIComponent(doctorId)+"&limit=1"))[0];
   if(!staff||staff.role!=="STAFF"||!staff.is_active||!doctor||!doctor.is_verified)throw new Error("invalid_input");
   if(clinicId&&!(await rows("doctor_clinics?select=id&doctor_id=eq."+encodeURIComponent(doctorId)+"&id=eq."+encodeURIComponent(clinicId)+"&limit=1")).length)throw new Error("invalid_input");
   const existing=(await rows("staff_doctor_assignments?select=id&staff_id=eq."+encodeURIComponent(staffId)+"&doctor_id=eq."+encodeURIComponent(doctorId)+"&clinic_id="+(clinicId?"eq."+encodeURIComponent(clinicId):"is.null")+"&limit=1"))[0];
   const assignment=existing?(await write("staff_doctor_assignments?id=eq."+encodeURIComponent(existing.id),"PATCH",{is_active:true}))[0]:(await write("staff_doctor_assignments","POST",{staff_id:staffId,doctor_id:doctorId,clinic_id:clinicId,assigned_by:a.id,is_active:true}))[0];
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:"STAFF_DOCTOR_ASSIGNED",target_type:"staff_doctor_assignment",target_id:assignment.id,metadata:{staffId,doctorId,clinicId}});
   return reply({assignment},201);
  }
  if(req.method==="DELETE"&&path.startsWith("/staff/doctor-assignments/")){
   requireRole(a,"OWNER","MANAGER");const id=decodeURIComponent(path.slice("/staff/doctor-assignments/".length)),assignment=(await rows("staff_doctor_assignments?select=id,staff_id,doctor_id&id=eq."+encodeURIComponent(id)+"&limit=1"))[0];if(!assignment)throw new Error("not_found");
   const updated=(await write("staff_doctor_assignments?id=eq."+encodeURIComponent(id),"PATCH",{is_active:false}))[0];await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:"STAFF_DOCTOR_UNASSIGNED",target_type:"staff_doctor_assignment",target_id:id,metadata:{}});return reply({assignment:updated});
  }
  if(req.method==="GET"&&path==="/staff/attendance"){
   requireRole(a,"OWNER","MANAGER","STAFF");
   const date=String(url.searchParams.get("date")||new Date().toISOString().slice(0,10));
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error("invalid_input");
   const roles=a.role==="OWNER"?"MANAGER,STAFF":"STAFF";
   let members:any[]=[];
   if(a.role==="STAFF")members=await rows("users?select=id,name,phone,role,created_at&id=eq."+encodeURIComponent(a.id)+"&is_active=eq.true&limit=1");
   else if(a.role==="OWNER")members=await rows("users?select=id,name,phone,role,created_at&role=in.("+roles+")&is_active=eq.true&order=role.asc,name.asc&limit=500");
   else{const assigned=await rows("manager_staff_assignments?select=staff_id&manager_id=eq."+encodeURIComponent(a.id)+"&is_active=eq.true"),ids=assigned.map(x=>x.staff_id);members=ids.length?await rows("users?select=id,name,phone,role,created_at&id=in.("+ids.join(",")+")&is_active=eq.true&order=name.asc&limit=500"):[];}
   const records=await rows("staff_attendance_records?select=id,user_id,attendance_date,status,check_in_at,check_out_at,note,recorded_by&attendance_date=eq."+date+"&limit=1000");
   const byUser=new Map(records.map((r:any)=>[r.user_id,r]));
   return reply({date,attendance:members.map((u:any)=>({userId:u.id,name:u.name,phone:u.phone,role:u.role,createdAt:u.created_at,record:byUser.get(u.id)||null}))});
  }
  if(req.method==="POST"&&path==="/staff/attendance"){
   requireRole(a,"OWNER","MANAGER");
   const b=await json(req),userId=String(b.userId||""),date=String(b.date||new Date().toISOString().slice(0,10)),status=String(b.status||""),note=String(b.note||"").trim().slice(0,500);
   if(!userId||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!["PRESENT","ABSENT","LEAVE","HALF_DAY"].includes(status))throw new Error("invalid_input");
   const target=(await rows("users?select=id,role,is_active&id=eq."+encodeURIComponent(userId)+"&limit=1"))[0];
   if(!target||!target.is_active||!(a.role==="OWNER"?["MANAGER","STAFF"]:["STAFF"]).includes(target.role))throw new Error("forbidden");
   if(a.role==="MANAGER"&&!(await rows("manager_staff_assignments?select=id&manager_id=eq."+encodeURIComponent(a.id)+"&staff_id=eq."+encodeURIComponent(userId)+"&is_active=eq.true&limit=1")).length)throw new Error("forbidden");
   const payload={user_id:userId,attendance_date:date,status,check_in_at:status==="PRESENT"?new Date().toISOString():null,recorded_by:a.id,note:note||null,updated_at:new Date().toISOString()};
   const saved=await db("staff_attendance_records?on_conflict=user_id,attendance_date",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=representation"},body:JSON.stringify(payload)});
   if(!saved.ok)throw new Error("database_error");
   const record=(await saved.json() as any[])[0];
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:"STAFF_ATTENDANCE_RECORDED",target_type:"user",target_id:userId,metadata:{date,status}});
   return reply({ok:true,record});
  }
  if(req.method==="POST"&&path==="/staff/invitations"){
   requireRole(a,"OWNER","MANAGER");
   const b=await json(req),name=String(b.name||"").trim(),phone=String(b.phone||"").replace(/[\s()-]/g,""),localPhone=phone.replace(/^\+91/,""),role=String(b.role||"");
   if(name.length<2||name.length>100||!/^[6-9]\d{9}$/.test(localPhone)||!["STAFF","MANAGER"].includes(role))throw new Error("invalid_input");
   if(a.role==="MANAGER"&&role!=="STAFF")throw new Error("forbidden");
   if(a.role!=="OWNER"&&a.role!=="MANAGER")throw new Error("forbidden");
   const normalized=phone.startsWith("+91")?phone:"+91"+phone;
   if((await rows("users?select=id&phone=eq."+encodeURIComponent(normalized)+"&limit=1")).length)return reply({error:"account_already_exists"},409);
   if((await rows("staff_invitations?select=id&phone=eq."+encodeURIComponent(normalized)+"&accepted_at=is.null&revoked_at=is.null&limit=1")).length)return reply({error:"invitation_exists"},409);
   const inv=(await write("staff_invitations","POST",{phone:normalized,name,role,invited_by:a.id,expires_at:new Date(Date.now()+7*86400000).toISOString()}))[0];
   return reply({ok:true,invitation:{id:inv.id,phone:inv.phone,name:inv.name,role:inv.role,expiresAt:inv.expires_at}},201);
  }
  if(req.method==="POST"&&path==="/auth/logout"){const token=(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");await write("user_sessions?token_hash=eq."+await sha(token),"PATCH",{revoked_at:new Date().toISOString()});return reply({ok:true})}
  if(req.method==="GET"&&path==="/me")return reply({user:a});
  if(req.method==="GET"&&path==="/doctor/profile"){
   const id=await doctorOwned(a),doctor=(await rows("doctors?select=*&id=eq."+encodeURIComponent(id)+"&limit=1"))[0];
   const clinics=await rows("doctor_clinics?select=*&doctor_id=eq."+encodeURIComponent(id)+"&order=created_at.asc");
   const schedules=await rows("doctor_schedules?select=*&doctor_id=eq."+encodeURIComponent(id)+"&order=weekday.asc,start_time.asc");
   return reply({doctor,clinics,schedules});
  }
  if(req.method==="GET"&&path==="/doctor-clinics"){
   const doctorId=String(url.searchParams.get("doctorId")||"").trim();if(!doctorId)throw new Error("invalid_input");
   return reply({clinics:await rows("doctor_clinics?select=id,doctor_id,clinic_name,address,city,state,postal_code&doctor_id=eq."+encodeURIComponent(doctorId)+"&order=created_at.asc")});
  }
  if(req.method==="GET"&&path==="/doctor/clinics"){
   const id=await doctorOwned(a);return reply({clinics:await rows("doctor_clinics?select=*&doctor_id=eq."+encodeURIComponent(id)+"&order=created_at.asc")});
  }
  if(req.method==="POST"&&path==="/doctor/clinics"){
   const id=await doctorOwned(a),b=await json(req),name=String(b.clinicName||"").trim(),address=String(b.address||"").trim();if(name.length<2||address.length<5)throw new Error("invalid_input");
   const clinic=(await write("doctor_clinics","POST",{doctor_id:id,clinic_name:name.slice(0,160),address:address.slice(0,500),city:String(b.city||"").slice(0,100)||null,state:String(b.state||"").slice(0,100)||null,postal_code:String(b.postalCode||"").slice(0,12)||null,phone:String(b.phone||"").slice(0,20)||null}))[0];return reply({clinic},201);
  }
  if(req.method==="GET"&&path==="/doctor/schedules"){
   const id=await doctorOwned(a);return reply({schedules:await rows("doctor_schedules?select=*&doctor_id=eq."+encodeURIComponent(id)+"&order=weekday.asc,start_time.asc")});
  }
  if(req.method==="POST"&&path==="/doctor/schedules"){
   const id=await doctorOwned(a),b=await json(req),weekday=Number(b.weekday),slot=Number(b.slotMinutes||15),capacity=Number(b.maxPatientsPerSlot||1),start=String(b.startTime||""),end=String(b.endTime||""),clinicId=b.clinicId?String(b.clinicId):null;
   if(!Number.isInteger(weekday)||weekday<0||weekday>6||!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(start)||!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(end)||start>=end||!Number.isInteger(slot)||slot<5||slot>120||!Number.isInteger(capacity)||capacity<1||capacity>20)throw new Error("invalid_input");
   if(clinicId&&!(await rows("doctor_clinics?select=id&doctor_id=eq."+encodeURIComponent(id)+"&id=eq."+encodeURIComponent(clinicId)+"&limit=1")).length)throw new Error("invalid_input");
   const schedule=(await write("doctor_schedules","POST",{doctor_id:id,clinic_id:clinicId,weekday,start_time:start,end_time:end,slot_minutes:slot,max_patients_per_slot:capacity,is_active:true}))[0];return reply({schedule},201);
  }
  if(req.method==="GET"&&path==="/waitlist"){
   let f="select=*&order=created_at.asc&limit=200";if(a.role==="PATIENT")f+="&patient_id=eq."+encodeURIComponent(a.id);else if(a.role==="DOCTOR")f+="&doctor_id=eq."+encodeURIComponent(await doctorOwned(a));else requireRole(a,"OWNER","MANAGER","STAFF");return reply({waitlist:await rows("booking_waitlist?"+f)});
  }
  if(req.method==="POST"&&path==="/doctor-applications"){
   requireRole(a,"PATIENT");
   if((await rows("doctor_applications?select=id&user_id=eq."+encodeURIComponent(a.id)+"&status=in.(PENDING,NEEDS_INFO)&limit=1")).length)throw new Error("application_exists");
   const form=await req.formData(),v=(k:string)=>String(form.get(k)||"").trim(),need=["fullName","specialty","qualification","registrationNumber","city","district","state"];
   if(need.some(k=>v(k).length<2))throw new Error("invalid_input");if(!Number.isFinite(Number(v("consultationFee")))||Number(v("consultationFee"))<0)throw new Error("invalid_input");if(!Number.isInteger(Number(v("experienceYears")))||Number(v("experienceYears"))<0||Number(v("experienceYears"))>80)throw new Error("invalid_input");
   const appId=crypto.randomUUID(),docs:any={},allowed=["application/pdf","image/jpeg","image/png"];
   for(const k of ["medicalRegistration","degreeCertificate","identityProof","profilePhoto"]){
    const file=form.get(k);if(!(file instanceof File)||file.size===0)throw new Error("invalid_input");if(file.size>6*1024*1024)throw new Error("file_too_large");const ext=String(file.name||"").split(".").pop().toLowerCase(),mime=allowed.includes(file.type)?file.type:({pdf:"application/pdf",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png"} as any)[ext];if(!mime)throw new Error("unsupported_file");
    const name=String(file.name||k).replace(/[^a-zA-Z0-9._-]/g,"_").slice(-90),objectPath=a.id+"/doctor-applications/"+appId+"/"+k+"-"+name;
    const up=await fetch(base()+"/storage/v1/object/docbharat-private/"+objectPath,{method:"POST",headers:{apikey:key(),Authorization:"Bearer "+key(),"Content-Type":mime,"x-upsert":"false"},body:await file.arrayBuffer(),signal:AbortSignal.timeout(20000)});if(!up.ok)throw new Error("database_error");docs[k]=objectPath;
   }
   const app=(await write("doctor_applications","POST",{id:appId,user_id:a.id,full_name:v("fullName").slice(0,160),specialty:v("specialty").slice(0,160),qualification:v("qualification").slice(0,300),experience_years:Math.max(0,Math.min(80,Number(v("experienceYears")||0))),registration_number:v("registrationNumber").slice(0,120),city:v("city").slice(0,120),district:v("district").slice(0,120),state:v("state").slice(0,120),clinic_name:v("clinicName").slice(0,160)||null,clinic_address:v("clinicAddress").slice(0,500)||null,consultation_fee_paise:Math.max(0,Math.min(100000000,Math.round(Number(v("consultationFee")||0)*100))),bio:v("bio").slice(0,2000)||null,document_paths:docs,status:"PENDING"}))[0];
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action:"DOCTOR_APPLICATION_SUBMITTED",target_type:"doctor_application",target_id:appId,metadata:{documentCount:4}});return reply({application:{id:app.id,status:app.status,full_name:app.full_name,specialty:app.specialty,district:app.district,state:app.state,created_at:app.created_at}},201);
  }
  if(req.method==="GET"&&path==="/doctor-applications/mine"){
   requireRole(a,"PATIENT","DOCTOR");const applications=await rows("doctor_applications?select=id,status,review_reason,created_at,updated_at&user_id=eq."+encodeURIComponent(a.id)+"&order=created_at.desc&limit=10");return reply({applications});
  }
  if(req.method==="GET"&&path==="/doctor-applications"){
   requireRole(a,"OWNER","MANAGER");let apps=await rows("doctor_applications?select=id,user_id,full_name,specialty,qualification,experience_years,registration_number,city,district,state,clinic_name,clinic_address,consultation_fee_paise,bio,document_paths,status,review_reason,created_at&order=created_at.asc&limit=200");
   if(a.role==="MANAGER"){const regions=await rows("manager_regions?select=state,district&manager_id=eq."+encodeURIComponent(a.id));apps=apps.filter((x:any)=>regions.some((z:any)=>String(z.state).toLowerCase()===String(x.state).toLowerCase()&&(!z.district||String(z.district).toLowerCase()===String(x.district).toLowerCase())));}
   const ids=apps.map((x:any)=>x.id),reviewed=ids.length?await rows("audit_logs?select=target_id,created_at,metadata&target_type=eq.doctor_application&action=eq.DOCTOR_APPLICATION_MANAGER_REVIEWED&target_id=in.("+ids.map(encodeURIComponent).join(",")+")"):[],reviewMap=new Map(reviewed.map((x:any)=>[x.target_id,x]));
   return reply({applications:apps.map((x:any)=>({...x,manager_reviewed:reviewMap.has(x.id),manager_reviewed_at:reviewMap.get(x.id)?.created_at||null}))});
  }
  if(req.method==="GET"&&path.startsWith("/doctor-applications/")&&path.endsWith("/documents")){
   requireRole(a,"OWNER","MANAGER");const id=decodeURIComponent(path.slice("/doctor-applications/".length,-"/documents".length)),app=(await rows("doctor_applications?select=id,document_paths,state,district&id=eq."+encodeURIComponent(id)+"&limit=1"))[0];if(!app)throw new Error("not_found");
   if(a.role==="MANAGER"){const regions=await rows("manager_regions?select=state,district&manager_id=eq."+encodeURIComponent(a.id));if(!regions.some((z:any)=>String(z.state).toLowerCase()===String(app.state).toLowerCase()&&(!z.district||String(z.district).toLowerCase()===String(app.district).toLowerCase())))throw new Error("forbidden");}
   const links:any={};for(const [k,p] of Object.entries(app.document_paths||{})){const signed=await fetch(base()+"/storage/v1/object/sign/docbharat-private/"+String(p).split("/").map(encodeURIComponent).join("/"),{method:"POST",headers:{apikey:key(),Authorization:"Bearer "+key(),"Content-Type":"application/json"},body:JSON.stringify({expiresIn:300})});if(!signed.ok)throw new Error("database_error");const d=await signed.json() as any;links[k]=base()+"/storage/v1"+(d.signedURL||"");}return reply({documents:links});
  }
  if(req.method==="PATCH"&&path.startsWith("/doctor-applications/")&&path.endsWith("/review")){
   requireRole(a,"OWNER","MANAGER");
   const id=decodeURIComponent(path.slice("/doctor-applications/".length,-"/review".length)),b=await json(req),status=String(b.status||""),reason=String(b.reason||"").trim();
   if(reason.length<3)throw new Error("review_reason_required");
   if(!["APPROVED","REJECTED"].includes(status))throw new Error("invalid_input");
   const app=(await rows("doctor_applications?select=*&id=eq."+encodeURIComponent(id)+"&limit=1"))[0];
   if(!app)throw new Error("not_found");
   if(app.status!=="PENDING")throw new Error("already_reviewed");
   if(a.role==="MANAGER"){
    const regions=await rows("manager_regions?select=state,district&manager_id=eq."+encodeURIComponent(a.id));
    if(!regions.some((z:any)=>String(z.state).toLowerCase()===String(app.state).toLowerCase()&&(!z.district||String(z.district).toLowerCase()===String(app.district).toLowerCase())))throw new Error("forbidden");
   }
   const updated=(await write("doctor_applications?id=eq."+encodeURIComponent(id),"PATCH",{status,reviewer_id:a.id,review_reason:reason.slice(0,1000),reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()}))[0];
   if(status==="APPROVED"){
    const existing=(await rows("doctors?select=id&user_id=eq."+encodeURIComponent(app.user_id)+"&limit=1"))[0];
    const data={user_id:app.user_id,is_verified:true,accepting_new_patients:true,display_name:app.full_name,specialty:app.specialty,qualification:app.qualification,experience_years:app.experience_years,consultation_fee_paise:app.consultation_fee_paise,bio:app.bio,city:app.city,state:app.state,district:app.district,updated_at:new Date().toISOString()};
    const doctor=existing?(await write("doctors?id=eq."+encodeURIComponent(existing.id),"PATCH",data))[0]:(await write("doctors","POST",data))[0];
    if(app.clinic_name&&app.clinic_address){
     const clinic=(await rows("doctor_clinics?select=id&doctor_id=eq."+encodeURIComponent(doctor.id)+"&limit=1"))[0];
     if(!clinic)await write("doctor_clinics","POST",{doctor_id:doctor.id,clinic_name:app.clinic_name,address:app.clinic_address,city:app.city,state:app.state});
    }
    await write("users?id=eq."+encodeURIComponent(app.user_id),"PATCH",{role:"DOCTOR",updated_at:new Date().toISOString()});
   }
   const action=(a.role==="MANAGER"?"DOCTOR_APPLICATION_MANAGER_":"DOCTOR_APPLICATION_OWNER_")+status;
   await write("audit_logs","POST",{id:crypto.randomUUID(),actor_user_id:a.id,action,target_type:"doctor_application",target_id:id,metadata:{reason:reason.slice(0,1000)}});
   return reply({application:updated});
  }
  if(req.method==="GET"&&path==="/doctors"){
   const term=(url.searchParams.get("q")||"").trim().replace(/[,%()]/g,"");const state=(url.searchParams.get("state")||"").trim().replace(/[,%()]/g,"");const city=(url.searchParams.get("city")||"").trim().replace(/[,%()]/g,"");
   let filter="select=id,user_id,display_name,specialty,qualification,experience_years,consultation_fee_paise,bio,city,state,is_verified,accepting_new_patients&is_verified=eq.true&accepting_new_patients=eq.true&limit=100";
   if(term)filter+="&or=(display_name.ilike.*"+encodeURIComponent(term)+"*,specialty.ilike.*"+encodeURIComponent(term)+"*)";
   if(state)filter+="&state=ilike."+encodeURIComponent(state);if(city)filter+="&city=ilike."+encodeURIComponent(city);
   const ds=await rows("doctors?"+filter);return reply({doctors:ds});
  }
  if(req.method==="GET"&&path==="/availability"){
   const doctorId=(url.searchParams.get("doctorId")||"").trim(),date=(url.searchParams.get("date")||"").trim(),visitType=url.searchParams.get("visitType")||"chamber",clinicId=url.searchParams.get("clinicId")||null;
   if(!doctorId||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!["chamber","video"].includes(visitType))throw new Error("invalid_input");
   const target=new Date(date+"T00:00:00+05:30");if(Number.isNaN(target.getTime()))throw new Error("invalid_input");
   const weekday=new Date(date+"T12:00:00+05:30").getUTCDay();
   let sf="select=start_time,end_time,slot_minutes from doctor_schedules?doctor_id=eq."+encodeURIComponent(doctorId)+"&weekday=eq."+weekday+"&is_active=eq.true";
   if(visitType==="chamber"){if(!clinicId)throw new Error("clinic_required");sf+="&clinic_id=eq."+encodeURIComponent(clinicId)}else sf+="&clinic_id=is.null";
   const schedules=await rows(sf),from=date+"T00:00:00+05:30",to=date+"T23:59:59.999+05:30";
   const booked=await rows("bookings?select=scheduled_at&doctor_id=eq."+encodeURIComponent(doctorId)+"&scheduled_at=gte."+encodeURIComponent(from)+"&scheduled_at=lte."+encodeURIComponent(to)+"&status=in.(PENDING_PAYMENT,CONFIRMED)");
   const taken=new Set(booked.map(x=>new Date(x.scheduled_at).getTime())),now=Date.now(),slots:any[]=[];
   for(const s of schedules){const [sh,sm]=String(s.start_time).slice(0,5).split(":").map(Number),[eh,em]=String(s.end_time).slice(0,5).split(":").map(Number);let mins=sh*60+sm,end=eh*60+em,step=Math.max(5,Number(s.slot_minutes)||15);
    while(mins+step<=end){const hh=String(Math.floor(mins/60)).padStart(2,"0"),mm=String(mins%60).padStart(2,"0"),at=new Date(date+"T"+hh+":"+mm+":00+05:30"),ts=at.getTime();if(ts>now&&!taken.has(ts))slots.push({scheduledAt:at.toISOString(),label:hh+":"+mm});mins+=step;}
   }
   slots.sort((x,y)=>x.scheduledAt.localeCompare(y.scheduledAt));return reply({doctorId,date,visitType,slots});
  }
  if(req.method==="POST"&&path.startsWith("/appointments/")&&path.endsWith("/cancel")){
   const id=decodeURIComponent(path.slice("/appointments/".length,-"/cancel".length));
   const booking=(await rows("bookings?select=id,patient_id,doctor_id&id=eq."+encodeURIComponent(id)+"&limit=1"))[0];if(!booking)throw new Error("not_found");
   if(a.role==="PATIENT"&&booking.patient_id!==a.id)throw new Error("forbidden");
   if(a.role==="DOCTOR"&&booking.doctor_id!==await doctorOwned(a))throw new Error("forbidden");
   if(!["PATIENT","DOCTOR"].includes(a.role))throw new Error("forbidden");
   const r=await db("rpc/docbharat_cancel_booking",{method:"POST",body:JSON.stringify({p_actor_id:a.id,p_booking_id:id})});
   if(!r.ok){const body=await r.text();if(body.includes("payment_refund_required"))throw new Error("payment_refund_required");if(body.includes("not_cancellable"))throw new Error("not_cancellable");throw new Error("database_error");}
   return reply(await r.json());
  }
  if(req.method==="GET"&&path==="/appointments"){
   let f="select=*&order=scheduled_at.asc&limit=500";
   if(a.role==="PATIENT")f+="&patient_id=eq."+encodeURIComponent(a.id);
   else if(a.role==="DOCTOR")f+="&doctor_id=eq."+encodeURIComponent(await doctorOwned(a));
   else if(a.role!=="OWNER"&&a.role!=="MANAGER"&&a.role!=="STAFF")throw new Error("forbidden");
   const appointments=await rows("bookings?"+f),doctorIds=[...new Set(appointments.map((x:any)=>x.doctor_id))],patientIds=[...new Set(appointments.map((x:any)=>x.patient_id))];
   const doctors=doctorIds.length?await rows("doctors?select=id,display_name,specialty&id=in.("+doctorIds.map(encodeURIComponent).join(",")+")"):[],patients=patientIds.length?await rows("users?select=id,name,phone&id=in.("+patientIds.map(encodeURIComponent).join(",")+")"):[];
   return reply({appointments:appointments.map((x:any)=>({...x,doctor:doctors.find((d:any)=>d.id===x.doctor_id)||null,patient:patients.find((p:any)=>p.id===x.patient_id)||null}))});
  }
  if(req.method==="POST"&&path==="/appointments"){
   requireRole(a,"PATIENT");const b=await json(req);
   if(!b.doctorId||!b.scheduledAt||!["chamber","video"].includes(b.visitType))throw new Error("invalid_input");
   const r=await db("rpc/docbharat_book_slot",{method:"POST",body:JSON.stringify({p_patient_id:a.id,p_doctor_id:String(b.doctorId),p_scheduled_at:b.scheduledAt,p_visit_type:b.visitType,p_clinic_id:b.clinicId||null,p_patient_note:String(b.patientNote||"").slice(0,1000)})});
   if(!r.ok){const body=await r.text();const code=["slot_already_booked","outside_working_hours","doctor_unavailable","clinic_required","clinic_not_found","slot_in_past"].find(x=>body.includes(x));throw new Error(code||"booking_failed")}
   return reply({appointment:await r.json()},201);
  }
  if(req.method==="POST"&&path==="/doctor/profile"){
   const id=await doctorOwned(a),b=await json(req);const patch:any={updated_at:new Date().toISOString()};
   for(const k of ["display_name","specialty","qualification","bio","city","state"])if(typeof b[k]==="string")patch[k]=b[k].slice(0,2000);
   if(Number.isInteger(b.experience_years)&&b.experience_years>=0&&b.experience_years<=80)patch.experience_years=b.experience_years;
   if(Number.isInteger(b.consultation_fee_paise)&&b.consultation_fee_paise>=100&&b.consultation_fee_paise<=100000000)patch.consultation_fee_paise=b.consultation_fee_paise;
   return reply({doctor:(await write("doctors?id=eq."+id,"PATCH",patch))[0]});
  }
  if(req.method==="POST"&&path==="/medical-records/upload"){
   requireRole(a,"PATIENT");const form=await req.formData(),file=form.get("file"),title=String(form.get("title")||"").trim(),category=String(form.get("category")||"").trim();
   if(!(file instanceof File)||!file.size||title.length<2||category.length<2)throw new Error("invalid_input");
   if(file.size>10*1024*1024)throw new Error("file_too_large");if(!["application/pdf","image/jpeg","image/png"].includes(file.type))throw new Error("unsupported_file");
   const id=crypto.randomUUID(),name=String(file.name||"record").replace(/[^a-zA-Z0-9._-]/g,"_").slice(-90),objectPath=a.id+"/medical-records/"+id+"/"+name;
   const up=await fetch(base()+"/storage/v1/object/docbharat-private/"+objectPath,{method:"POST",headers:{apikey:key(),Authorization:"Bearer "+key(),"Content-Type":file.type,"x-upsert":"false"},body:await file.arrayBuffer(),signal:AbortSignal.timeout(20000)});if(!up.ok)throw new Error("database_error");
   const rec=(await write("medical_records","POST",{id,patient_id:a.id,title:title.slice(0,180),category:category.slice(0,80),storage_path:objectPath,mime_type:file.type,file_size_bytes:file.size,record_date:String(form.get("recordDate")||"")||null,shared_with_doctor:form.get("sharedWithDoctor")==="true"}))[0];
   return reply({record:rec},201);
  }
  if(req.method==="GET"&&path.startsWith("/medical-records/")&&path.endsWith("/download")){
   const id=decodeURIComponent(path.slice("/medical-records/".length,-"/download".length)),rec=(await rows("medical_records?select=id,patient_id,doctor_id,storage_path,shared_with_doctor,deleted_at&id=eq."+encodeURIComponent(id)+"&limit=1"))[0];
   if(!rec||rec.deleted_at)throw new Error("not_found");
   if(a.role==="PATIENT"&&rec.patient_id!==a.id)throw new Error("forbidden");
   if(a.role==="DOCTOR"&&(rec.shared_with_doctor!==true||rec.doctor_id!==await doctorOwned(a)))throw new Error("forbidden");
   if(!["PATIENT","DOCTOR"].includes(a.role))throw new Error("forbidden");
   const signed=await fetch(base()+"/storage/v1/object/sign/docbharat-private/"+String(rec.storage_path).split("/").map(encodeURIComponent).join("/"),{method:"POST",headers:{apikey:key(),Authorization:"Bearer "+key(),"Content-Type":"application/json"},body:JSON.stringify({expiresIn:300})});if(!signed.ok)throw new Error("database_error");const d=await signed.json() as any;return reply({url:base()+"/storage/v1"+(d.signedURL||"")});
  }
  if(req.method==="GET"&&path==="/medical-records"){
   let f="select=*&deleted_at=is.null&order=created_at.desc&limit=100";
   if(a.role==="PATIENT")f+="&patient_id=eq."+a.id;
   else if(a.role==="DOCTOR"){const id=await doctorOwned(a);f+="&doctor_id=eq."+id+"&shared_with_doctor=eq.true"}
   else throw new Error("forbidden");
   return reply({records:await rows("medical_records?"+f)});
  }
  if(req.method==="POST"&&path==="/medical-records"){
   requireRole(a,"PATIENT");const b=await json(req);const path=String(b.storagePath||"");
   if(!path.startsWith(a.id+"/")||!String(b.title||"").trim()||!String(b.category||"").trim())throw new Error("invalid_input");
   const rec=(await write("medical_records","POST",{patient_id:a.id,title:String(b.title).slice(0,180),category:String(b.category).slice(0,80),storage_path:path,mime_type:b.mimeType,file_size_bytes:b.fileSizeBytes,record_date:b.recordDate||null,shared_with_doctor:!!b.sharedWithDoctor}))[0];
   return reply({record:rec},201);
  }
  if(req.method==="GET"&&path==="/prescriptions"){
   let f="select=*&order=created_at.desc&limit=100";
   if(a.role==="PATIENT")f+="&patient_id=eq."+a.id;else if(a.role==="DOCTOR")f+="&doctor_id=eq."+await doctorOwned(a);else throw new Error("forbidden");
   return reply({prescriptions:await rows("prescriptions?"+f)});
  }
  if(req.method==="POST"&&path==="/prescriptions"){
   const id=await doctorOwned(a),b=await json(req);if(!b.bookingId||!Array.isArray(b.medicines))throw new Error("invalid_input");
   const booking=(await rows("bookings?select=id,patient_id,doctor_id,status&id=eq."+b.bookingId+"&doctor_id=eq."+id+"&limit=1"))[0];if(!booking||booking.status==="CANCELLED")throw new Error("not_found");
   const p=(await write("prescriptions","POST",{booking_id:booking.id,patient_id:booking.patient_id,doctor_id:id,diagnosis:String(b.diagnosis||"").slice(0,2000),medicines:b.medicines.slice(0,50),advice:String(b.advice||"").slice(0,4000),follow_up_date:b.followUpDate||null,storage_path:b.storagePath||null,notes:String(b.notes||"").slice(0,2000),signed_at:b.storagePath?new Date().toISOString():null}))[0];
   return reply({prescription:p},201);
  }
  if(req.method==="POST"&&path==="/support/tickets"){
   const b=await json(req);if(!String(b.subject||"").trim()||!String(b.description||"").trim())throw new Error("invalid_input");
   const t=(await write("support_tickets","POST",{created_by:a.id,subject:String(b.subject).slice(0,180),description:String(b.description).slice(0,4000),category:String(b.category||"general").slice(0,60),priority:["low","normal","high","urgent"].includes(b.priority)?b.priority:"normal"}))[0];return reply({ticket:t},201);
  }
  if(req.method==="GET"&&path==="/support/tickets"){
   let f="select=*&order=created_at.desc&limit=100";
   if(a.role==="PATIENT"||a.role==="DOCTOR")f+="&created_by=eq."+encodeURIComponent(a.id);
   else if(a.role==="STAFF")f+="&or=(assigned_to.eq."+encodeURIComponent(a.id)+",created_by.eq."+encodeURIComponent(a.id)+")";
   else if(a.role==="MANAGER"){const assigned=await rows("manager_staff_assignments?select=staff_id&manager_id=eq."+encodeURIComponent(a.id)+"&is_active=eq.true"),ids=assigned.map(x=>x.staff_id);f+="&or=(created_by.eq."+encodeURIComponent(a.id)+(ids.length?",assigned_to.in.("+ids.map(encodeURIComponent).join(",")+")":"")+")";}
   else requireRole(a,"OWNER");
   return reply({tickets:await rows("support_tickets?"+f)});
  }
  if(req.method==="PATCH"&&path.startsWith("/support/tickets/")){
   requireRole(a,"STAFF","MANAGER","OWNER");const id=path.split("/").pop()||"",b=await json(req),ticket=(await rows("support_tickets?select=id,assigned_to,created_by&id=eq."+encodeURIComponent(id)+"&limit=1"))[0];if(!ticket)throw new Error("not_found");
   if(a.role==="STAFF"&&ticket.assigned_to!==a.id&&ticket.created_by!==a.id)throw new Error("forbidden");
   if(a.role==="MANAGER"){const assigned=await rows("manager_staff_assignments?select=staff_id&manager_id=eq."+encodeURIComponent(a.id)+"&is_active=eq.true"),ids=new Set(assigned.map(x=>x.staff_id));if(ticket.created_by!==a.id&&!ids.has(ticket.assigned_to))throw new Error("forbidden");if(typeof b.assignedTo==="string"&&!ids.has(b.assignedTo))throw new Error("forbidden");}
   const patch:any={updated_at:new Date().toISOString()};if(["open","in_progress","resolved","closed"].includes(b.status))patch.status=b.status;if(a.role!=="STAFF"&&typeof b.assignedTo==="string")patch.assigned_to=b.assignedTo;
   const t=(await write("support_tickets?id=eq."+encodeURIComponent(id),"PATCH",patch))[0];if(!t)throw new Error("not_found");return reply({ticket:t});
  }
  if(req.method==="GET"&&path==="/tasks"){
   let f="select=*&order=created_at.desc&limit=300";
   if(a.role==="STAFF")f+="&assigned_to=eq."+encodeURIComponent(a.id);
   else if(a.role==="MANAGER")f+="&or=(assigned_to.eq."+encodeURIComponent(a.id)+",created_by.eq."+encodeURIComponent(a.id)+")";
   else requireRole(a,"OWNER");
   return reply({tasks:await rows("staff_tasks?"+f)});
  }
  if(req.method==="POST"&&path==="/tasks"){
   requireRole(a,"MANAGER","OWNER");const b=await json(req);if(!b.assignedTo||!String(b.title||"").trim())throw new Error("invalid_input");
   const target=(await rows("users?select=id,role,is_active&id=eq."+encodeURIComponent(b.assignedTo)+"&limit=1"))[0];if(!target||target.role!=="STAFF"||!target.is_active)throw new Error("invalid_input");
   const t=(await write("staff_tasks","POST",{assigned_to:b.assignedTo,created_by:a.id,title:String(b.title).slice(0,180),description:String(b.description||"").slice(0,2000),due_at:b.dueAt||null}))[0];return reply({task:t},201);
  }
  if(req.method==="PATCH"&&path.startsWith("/tasks/")){
   requireRole(a,"STAFF","MANAGER","OWNER");const id=path.split("/").pop()||"",b=await json(req);const task=(await rows("staff_tasks?select=id,assigned_to,created_by&id=eq."+id))[0];if(!task)throw new Error("not_found");if(a.role==="STAFF"&&task.assigned_to!==a.id)throw new Error("forbidden");if(a.role==="MANAGER"&&task.assigned_to!==a.id&&task.created_by!==a.id)throw new Error("forbidden");
   const status=["pending","in_progress","completed","blocked"].includes(b.status)?b.status:"pending";return reply({task:(await write("staff_tasks?id=eq."+id,"PATCH",{status}))[0]});
  }
  return reply({error:"not_found"},404);
 }catch(e){const m=safeErr(e);return reply({error:m},m==="unauthorized"?401:m==="forbidden"?403:m==="not_found"?404:m==="invalid_json"||m==="invalid_input"?400:503)}
}
Bun.serve({hostname:"0.0.0.0",port:Number(Bun.env.PORT||3000),fetch:handle});