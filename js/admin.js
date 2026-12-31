(() => {
'use strict';
const db=window.rannaRongSupabase, $=id=>document.getElementById(id);
let user=null, categories=[], recipes=[];
const notice=$('adminNotice');
const msg=(el,s,bad=false)=>{el.textContent=s;el.classList.toggle('error',bad);};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function init(){
 if(!db){msg(notice,'Supabase connection unavailable. Refresh the page.',true);return;}
 // Wait briefly for Supabase to finish restoring an OAuth callback/session before redirecting.
 let session=null;
 const existing=await db.auth.getSession();
 session=existing.data?.session||null;
 if(!session){
   msg(notice,'Finishing sign-in…');
   session=await new Promise(resolve=>{
     let finished=false;
     const finish=value=>{if(finished)return;finished=true;clearTimeout(timer);subscription?.data?.subscription?.unsubscribe();resolve(value||null);};
     const {data:subscription}=db.auth.onAuthStateChange((event,nextSession)=>{
       if(nextSession&&(event==='SIGNED_IN'||event==='INITIAL_SESSION'||event==='TOKEN_REFRESHED'))finish(nextSession);
     });
     const timer=setTimeout(()=>finish(null),9000);
     db.auth.getSession().then(({data})=>{if(data?.session)finish(data.session);}).catch(()=>finish(null));
   });
 }
 if(!session){location.replace('auth.html?next=admin.html');return;}
 user=session.user;$('adminEmail').textContent=user.email||'Admin';
 const {data:allowed,error:checkError}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
 if(checkError){msg(notice,'Admin check failed: '+checkError.message,true);return;}
 if(!allowed){msg(notice,'Access denied: this account is not listed as an administrator.',true);return;}
 $('adminWorkspace').hidden=false;await loadOrderSettings();await load();
}
async function loadOrderSettings(){
 const input=$('orderWhatsappNumber'),toggle=$('ordersEnabled'),status=$('orderSettingsNotice');
 if(!input||!toggle)return;
 try{
  const {data,error}=await db.from('site_settings').select('key,value').in('key',['whatsapp_order_number','orders_enabled']);
  if(error)throw error;
  const settings=Object.fromEntries((data||[]).map(x=>[x.key,x.value]));
  input.value=settings.whatsapp_order_number||'+91 9883642683';
  toggle.checked=settings.orders_enabled!=='false';
 }catch(error){
  status.textContent='Settings table needs setup in Supabase (see supabase-order-settings.sql). Default number is ready for orders.';
  status.classList.add('error');
 }
}
$('orderSettingsForm')?.addEventListener('submit',async e=>{
 e.preventDefault();
 const button=$('saveOrderSettings'),status=$('orderSettingsNotice');
 const digits=$('orderWhatsappNumber').value.replace(/\\D/g,'');
 if(digits.length<10||digits.length>15){status.textContent='Enter a valid number with country code.';status.classList.add('error');return;}
 button.disabled=true;status.classList.remove('error');status.textContent='Saving…';
 try{
  const values=[
   {key:'whatsapp_order_number',value:digits},
   {key:'orders_enabled',value:String($('ordersEnabled').checked)}
  ];
  const {error}=await db.from('site_settings').upsert(values,{onConflict:'key'});
  if(error)throw error;
  status.textContent='Order settings saved successfully.';
 }catch(error){
  status.textContent='Could not save settings: '+error.message;
  status.classList.add('error');
 }finally{button.disabled=false;}
});
async function load(){
 msg(notice,'Loading dashboard…');
 const [c,r]=await Promise.all([
  db.from('categories').select('id,name_en,name_bn,slug').order('name_en'),
  db.from('recipes').select('id,category_id,slug,title_en,title_bn,description_en,description_bn,image_url,prep_time,cook_time,difficulty,servings,is_published,created_at').order('created_at',{ascending:false})
 ]);
 if(c.error||r.error){msg(notice,'Could not load data: '+(c.error||r.error).message,true);return;}
 categories=c.data||[];recipes=r.data||[];
 $('recipeCategory').innerHTML='<option value="">Select category</option>'+categories.map(x=>'<option value="'+x.id+'">'+esc(x.name_en)+' / '+esc(x.name_bn)+'</option>').join('');
 render();msg(notice,'Admin access verified.');
}
function render(){
 $('totalRecipes').textContent=recipes.length;
 $('publishedRecipes').textContent=recipes.filter(x=>x.is_published).length;
 $('draftRecipes').textContent=recipes.filter(x=>!x.is_published).length;
 const q=$('adminSearch').value.trim().toLowerCase();
 const rows=recipes.filter(x=>(x.title_en+' '+x.title_bn+' '+x.slug).toLowerCase().includes(q));
 $('recipeRows').innerHTML=rows.length?rows.map(x=>{
 const cat=categories.find(c=>c.id===x.category_id);
 return '<tr><td>'+esc(x.title_en)+'<br><small>'+esc(x.title_bn)+'</small></td><td>'+esc(cat?.name_en||'—')+'</td><td>'+(Number(x.prep_time||0)+Number(x.cook_time||0))+' min</td><td><span class="rr-admin-status '+(x.is_published?'live':'')+'">'+(x.is_published?'Published':'Draft')+'</span></td><td><div class="rr-admin-actions"><button data-edit="'+x.id+'">Edit</button><button data-pub="'+x.id+'">'+(x.is_published?'Unpublish':'Publish')+'</button><button class="delete" data-del="'+x.id+'">Delete</button></div></td></tr>';
 }).join(''):'<tr><td colspan="5">No recipes found.</td></tr>';
}
function openForm(x){
 $('recipeForm').reset();$('recipeFormNotice').textContent='';$('recipeId').value=x?.id||'';
 $('recipeFormTitle').textContent=x?'Edit recipe':'Add recipe';
 for(const [id,key,def] of [['titleEn','title_en',''],['titleBn','title_bn',''],['recipeSlug','slug',''],['recipeCategory','category_id',''],['imageUrl','image_url',''],['descriptionEn','description_en',''],['descriptionBn','description_bn',''],['prepTime','prep_time',0],['cookTime','cook_time',0],['difficulty','difficulty','Easy'],['servings','servings',2]]) $(id).value=x?.[key]??def;
 $('isPublished').checked=!!x?.is_published;$('ingredientsInput').value='';$('stepsInput').value='';$('recipeModal').hidden=false;
 if(x) loadChildren(x.id);
}
async function loadChildren(id){
 const [a,b]=await Promise.all([
  db.from('ingredients').select('ingredient_en,ingredient_bn,quantity_en,quantity_bn').eq('recipe_id',id).order('sort_order'),
  db.from('recipe_steps').select('instruction_en,instruction_bn').eq('recipe_id',id).order('step_number')
 ]);
 if(a.error||b.error){msg($('recipeFormNotice'),'Could not load details: '+(a.error||b.error).message,true);return;}
 $('ingredientsInput').value=(a.data||[]).map(x=>[x.ingredient_en,x.ingredient_bn,x.quantity_en||'',x.quantity_bn||''].join(' | ')).join('\n');
 $('stepsInput').value=(b.data||[]).map(x=>x.instruction_en+' | '+x.instruction_bn).join('\n');
}
function parse(text,n,label){
 return text.split('\n').map(x=>x.trim()).filter(Boolean).map((line,i)=>{
 const p=line.split('|').map(x=>x.trim());
 if(p.length<n||p.slice(0,n).some(x=>!x))throw Error(label+' line '+(i+1)+': please provide all required fields separated by |');
 return p;
 });
}
$('newRecipeBtn').addEventListener('click',()=>openForm(null));
$('adminSearch').addEventListener('input',render);
$('recipeRows').addEventListener('click',async e=>{
 const edit=e.target.closest('[data-edit]'),pub=e.target.closest('[data-pub]'),del=e.target.closest('[data-del]');
 if(edit){openForm(recipes.find(x=>String(x.id)===edit.dataset.edit));return;}
 if(pub){const x=recipes.find(x=>String(x.id)===pub.dataset.pub);if(!x)return;const {error}=await db.from('recipes').update({is_published:!x.is_published,updated_at:new Date().toISOString()}).eq('id',x.id);if(error){msg(notice,error.message,true);return;}await load();return;}
 if(del){const x=recipes.find(x=>String(x.id)===del.dataset.del);if(!x||!confirm('Delete '+x.title_en+'? Ingredients and steps will also be deleted.'))return;const {error}=await db.from('recipes').delete().eq('id',x.id);if(error){msg(notice,error.message,true);return;}await load();}
});
document.querySelectorAll('[data-close-admin]').forEach(x=>x.addEventListener('click',()=>$('recipeModal').hidden=true));
function withSaveTimeout(promise, stage, ms=30000){
 let timer;
 return Promise.race([
  promise,
  new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(stage+' is taking too long. Check your connection and the recipe list before retrying.')),ms);})
 ]).finally(()=>clearTimeout(timer));
}
$('recipeForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const btn=$('saveRecipeBtn');
 if(btn.disabled)return;
 const originalText=btn.textContent;
 btn.disabled=true;btn.textContent='Saving…';
 const formNotice=$('recipeFormNotice');
 try{
  msg(formNotice,'Checking recipe details…');
  const ing=parse($('ingredientsInput').value,2,'Ingredient').map((p,i)=>({ingredient_en:p[0],ingredient_bn:p[1],quantity_en:p[2]||null,quantity_bn:p[3]||null,sort_order:i+1}));
  const steps=parse($('stepsInput').value,2,'Step').map((p,i)=>({step_number:i+1,instruction_en:p[0],instruction_bn:p[1]}));
  const slug=$('recipeSlug').value.trim().toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');
  if(!slug)throw Error('Enter a valid English URL slug.');
  const payload={category_id:$('recipeCategory').value||null,slug,title_en:$('titleEn').value.trim(),title_bn:$('titleBn').value.trim(),description_en:$('descriptionEn').value.trim()||null,description_bn:$('descriptionBn').value.trim()||null,image_url:$('imageUrl').value.trim()||null,prep_time:Number($('prepTime').value)||0,cook_time:Number($('cookTime').value)||0,difficulty:$('difficulty').value,servings:Number($('servings').value)||2,is_published:$('isPublished').checked,created_by:user.id,updated_at:new Date().toISOString()};
  const id=$('recipeId').value;
  msg(formNotice,'Saving recipe information…');
  const result=await withSaveTimeout(id?db.from('recipes').update(payload).eq('id',id).select('id').single():db.from('recipes').insert(payload).select('id').single(),'Recipe save');
  if(result.error)throw result.error;
  const rid=result.data.id;
  if(id){
   msg(formNotice,'Updating ingredients and cooking steps…');
   const [a,b]=await withSaveTimeout(Promise.all([db.from('ingredients').delete().eq('recipe_id',rid),db.from('recipe_steps').delete().eq('recipe_id',rid)]),'Recipe detail update');
   if(a.error||b.error)throw(a.error||b.error);
  }
  if(ing.length){
   msg(formNotice,'Saving ingredients…');
   const r=await withSaveTimeout(db.from('ingredients').insert(ing.map(x=>({...x,recipe_id:rid}))),'Ingredient save');
   if(r.error)throw r.error;
  }
  if(steps.length){
   msg(formNotice,'Saving cooking steps…');
   const r=await withSaveTimeout(db.from('recipe_steps').insert(steps.map(x=>({...x,recipe_id:rid}))),'Cooking-step save');
   if(r.error)throw r.error;
  }
  msg(formNotice,'Recipe saved. Refreshing dashboard…');
  await withSaveTimeout(load(),'Dashboard refresh');
  $('recipeModal').hidden=true;
 }catch(err){
  msg(formNotice,err?.message||'Save failed. Please try again.',true);
 }finally{
  btn.disabled=false;btn.textContent=originalText;
 }
});
$('adminLogout').addEventListener('click',async()=>{await db.auth.signOut();location.replace('auth.html');});
init().catch(e=>msg(notice,e.message||'Could not open dashboard.',true));
})();