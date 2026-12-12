// Data layer: the only file that talks to Supabase. Use the ANON key only, never the service-role key.
const CFG={url:'https://jxoqfprhfbtojwdbaafu.supabase.co',key:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4b3FmcHJoZmJ0b2p3ZGJhYWZ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5Mjc3MzMsImV4cCI6MjExMjUwMzczM30.3M6_URrTEuMFnGPYGxnPNTUBHcf6LUqeIHrhTTpuZJ4',bucket:'menu-images'};
const sb=window.supabase.createClient(CFG.url,CFG.key);
const must=r=>{if(r.error)throw r.error;return r.data};
const DB={
 async publicMenu(){const[c,i]=await Promise.all([sb.from('menu_categories').select('*').eq('is_active',true).order('display_order'),sb.from('menu_items').select('*').order('display_order')]);return{cats:must(c),items:must(i)}},
 cats:()=>sb.from('menu_categories').select('*').order('display_order').then(must),
 items:()=>sb.from('menu_items').select('*').order('display_order').then(must),
 save:(t,row)=>(row.id?sb.from(t).update(row).eq('id',row.id):sb.from(t).insert(row)).select().single().then(must),
 del:(t,id)=>sb.from(t).delete().eq('id',id).then(must),
 moveItems:(a,b)=>sb.from('menu_items').update({category_id:b}).eq('category_id',a).then(must),
 async upload(blob){const p=crypto.randomUUID()+'.webp';must(await sb.storage.from(CFG.bucket).upload(p,blob,{contentType:'image/webp',cacheControl:'31536000'}));return sb.storage.from(CFG.bucket).getPublicUrl(p).data.publicUrl},
 async rmImg(u){const p=u&&u.split('/'+CFG.bucket+'/')[1];if(p)await sb.storage.from(CFG.bucket).remove([p])}
};
