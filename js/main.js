(() => {
  'use strict';
  let language = 'en';
  let activeFilter = 'all';
  let orderWhatsappNumber = '919883642683';
  let ordersEnabled = true;
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const grid = $('#recipeGrid');
  const search = $('#recipeSearch');
  const chips = $$('.filter-chip');
  const toast = $('#toast');
  let toastTimer;
  // Neutral branded placeholder: never substitute an unrelated dish when an image fails.
  const recipeImageFallback = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#eee8d9"/><circle cx="400" cy="270" r="105" fill="#173d2b"/><path d="M300 330h200l-22 58H322z" fill="#d98a4b"/><path d="M340 255c0-50 120-50 120 0v54H340z" fill="#f8f5e9"/><path d="M370 210c-20-30 10-45 0-70m35 70c-20-30 10-45 0-70m35 70c-20-30 10-45 0-70" fill="none" stroke="#6b8b59" stroke-width="12" stroke-linecap="round"/><text x="400" y="470" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" fill="#173d2b">RannaRong</text><text x="400" y="510" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" fill="#8a7866">Recipe image unavailable</text></svg>'
  );
  function bindImageFallback(img) {
    img.addEventListener('error', () => {
      img.src = recipeImageFallback;
      img.alt = 'RannaRong recipe image unavailable';
      img.classList.add('image-fallback');
    }, { once: true });
  }

  const recipes = [
    {id:'macher',name:'Macher Jhol',bn:'মাছের ঝোল',category:'bengali',time:'35 min',level:'Easy',tag:'Bengali classic',image:'https://www.cookeatworld.com/wp-content/uploads/2019/11/Bengali-Fish-Curry-1.jpg',desc:'A comforting Bengali fish curry with potatoes, tomato and warming spices.',descBn:'আলু, টমেটো ও সুগন্ধি মশলায় তৈরি বাঙালির চিরচেনা মাছের ঝোল।',serves:4,ingredients:['4 pieces rohu or katla fish','2 potatoes, wedges','1 tomato, chopped','1 tsp turmeric','1 tsp cumin powder','Mustard oil, salt and green chilli'],ingredientsBn:['৪ টুকরো রুই বা কাতলা মাছ','২টি আলু টুকরো করা','১টি টমেটো কুচি','১ চা চামচ হলুদ','১ চা চামচ জিরে গুঁড়ো','সরষের তেল, নুন ও কাঁচালঙ্কা'],steps:['Rub fish with salt and turmeric; lightly fry and set aside.','Fry potatoes until lightly golden.','Add tomato and spices with a splash of water; cook until aromatic.','Add water, potatoes and fish. Simmer gently until cooked.','Finish with green chilli and serve with steamed rice.'],stepsBn:['মাছে নুন ও হলুদ মাখিয়ে হালকা ভেজে তুলে রাখুন।','আলু হালকা সোনালি করে ভেজে নিন।','টমেটো ও মশলা দিয়ে কষিয়ে নিন।','জল, আলু ও মাছ দিয়ে ঢেকে সিদ্ধ করুন।','কাঁচালঙ্কা দিয়ে গরম ভাতের সঙ্গে পরিবেশন করুন।']},
    {id:'biryani',name:'Chicken Biryani',bn:'চিকেন বিরিয়ানি',category:'indian',time:'60 min',level:'Medium',tag:'Indian favourite',image:'https://admin.riwaazla.com/storage/app/public/blog/2026-01-28-6979c96243302.png',desc:'Fragrant basmati rice layered with spiced chicken, herbs and fried onions.',descBn:'সুগন্ধি বাসমতি চাল, মশলাদার চিকেন, হার্বস ও বেরেস্তার মেলবন্ধন।',serves:4,ingredients:['500 g chicken','2 cups basmati rice','1 cup plain yoghurt','2 onions, sliced','2 tbsp biryani masala','Mint, coriander, whole spices and salt'],ingredientsBn:['৫০০ গ্রাম চিকেন','২ কাপ বাসমতি চাল','১ কাপ টক দই','২টি পেঁয়াজ কুচি','২ টেবিল চামচ বিরিয়ানি মশলা','পুদিনা, ধনেপাতা, গোটা গরম মশলা ও নুন'],steps:['Marinate chicken with yoghurt, biryani masala, salt and herbs for 30 minutes.','Parboil soaked rice with whole spices; drain.','Brown onions and cook the marinated chicken until nearly tender.','Layer rice over chicken, add herbs and a little warm milk or saffron water.','Cover tightly and cook on low heat until rice and chicken are done.'],stepsBn:['দই, বিরিয়ানি মশলা, নুন ও হার্বস দিয়ে চিকেন ৩০ মিনিট মেরিনেট করুন।','গোটা গরম মশলা দিয়ে ভেজানো চাল ৭০ শতাংশ সিদ্ধ করে জল ঝরান।','পেঁয়াজ ভেজে মেরিনেট করা চিকেন প্রায় সিদ্ধ করুন।','চিকেনের ওপর চাল, হার্বস ও জাফরান জল দিন।','ঢাকনা দিয়ে কম আঁচে দমে রান্না করুন।']},
    {id:'shukto',name:'Bengali Shukto',bn:'বাঙালি শুক্তো',category:'vegetarian',time:'40 min',level:'Medium',tag:'Plant forward',image:'https://kitchenofdebjani.com/wp-content/uploads/2022/08/Bengali-Shukto-Recipe-Debjanir-Rannaghar.jpg',desc:'A gentle medley of seasonal vegetables in a delicate Bengali milk-based sauce.',descBn:'মৌসুমি সবজি দিয়ে তৈরি বাঙালির ঐতিহ্যবাহী হালকা তেতো পদ।',serves:4,ingredients:['Bitter gourd, raw banana and potato','Drumsticks and sweet potato','1 tbsp mustard paste','1/2 cup milk','Panch phoron and bay leaf','Salt and a little ghee'],ingredientsBn:['উচ্ছে, কাঁচকলা ও আলু','সজনে ডাঁটা ও মিষ্টি আলু','১ টেবিল চামচ সরষে বাটা','আধ কাপ দুধ','পাঁচফোড়ন ও তেজপাতা','নুন ও সামান্য ঘি'],steps:['Cut vegetables into even pieces and lightly fry bitter gourd separately.','Temper oil with bay leaf and panch phoron.','Add remaining vegetables, salt and a little water; cover and cook.','Stir in mustard paste and milk; simmer until vegetables are tender.','Finish with a little ghee and serve with rice.'],stepsBn:['সবজি সমান টুকরো করে উচ্ছে আলাদা করে হালকা ভেজে নিন।','তেলে তেজপাতা ও পাঁচফোড়ন ফোড়ন দিন।','বাকি সবজি, নুন ও অল্প জল দিয়ে ঢেকে রান্না করুন।','সরষে বাটা ও দুধ দিয়ে সবজি নরম হওয়া পর্যন্ত ফুটান।','সামান্য ঘি দিয়ে ভাতের সঙ্গে পরিবেশন করুন।']},
    {id:'doi',name:'Mishti Doi',bn:'মিষ্টি দই',category:'dessert',time:'30 min + setting',level:'Easy',tag:'Sweet ending',image:'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Cc_fit/FOOD_CATALOG/IMAGES/CMS/2026/1/12/66695b00-1c77-4e5c-b362-bd965cbb6c82_dd0fed74-343e-4f3a-9cee-698c463468b4.jpg',desc:'Silky, caramel-kissed sweet yoghurt — a Bengali classic.',descBn:'ক্যারামেলের হালকা স্বাদে মোলায়েম মিষ্টি দই — বাঙালির প্রিয়।',serves:6,ingredients:['1 litre full-fat milk','1/2 cup sugar','2 tbsp plain yoghurt starter','2 tbsp water'],ingredientsBn:['১ লিটার ফুল-ফ্যাট দুধ','আধ কাপ চিনি','২ টেবিল চামচ টক দই','২ টেবিল চামচ জল'],steps:['Boil milk and reduce it slightly over low heat.','Melt sugar with water until amber; carefully mix into the milk.','Cool until lukewarm, then whisk in the yoghurt starter.','Pour into earthen cups and leave undisturbed in a warm place until set.','Chill before serving.'],stepsBn:['দুধ ফুটিয়ে অল্প কমিয়ে নিন।','চিনি ও জল গলিয়ে হালকা ক্যারামেল করে দুধে মেশান।','কুসুম গরম হলে টক দই মিশিয়ে দিন।','মাটির ভাঁড়ে ঢেলে উষ্ণ স্থানে জমতে দিন।','ঠান্ডা করে পরিবেশন করুন।']},
    {id:'aloo',name:'Aloo Posto',bn:'আলু পোস্ত',category:'bengali',time:'30 min',level:'Easy',tag:'Bengali comfort',image:'https://kitchenofdebjani.com/wp-content/uploads/2022/10/Bengali-Aloo-Posto-Recipe-Debjanir-Rannaghar.jpg',desc:'Soft potatoes tossed in a creamy poppy-seed paste with green chilli.',descBn:'পোস্ত বাটা ও কাঁচালঙ্কায় মাখা নরম আলুর সহজ বাঙালি পদ।',serves:3,ingredients:['4 potatoes, cubed','4 tbsp poppy seeds','2 green chillies','1/2 tsp nigella seeds','Mustard oil and salt'],ingredientsBn:['৪টি আলু','৪ টেবিল চামচ পোস্ত','২টি কাঁচালঙ্কা','আধ চা চামচ কালোজিরে','সরষের তেল ও নুন'],steps:['Soak poppy seeds and grind with green chilli to a smooth paste.','Heat mustard oil and add nigella seeds.','Add potatoes, salt and turmeric; stir for a few minutes.','Add poppy paste and a splash of water. Cover and cook until tender.'],stepsBn:['পোস্ত ভিজিয়ে কাঁচালঙ্কা দিয়ে মিহি বেটে নিন।','সরষের তেলে কালোজিরে ফোড়ন দিন।','আলু, নুন ও হলুদ দিয়ে নেড়ে নিন।','পোস্ত বাটা ও অল্প জল দিয়ে ঢেকে আলু সিদ্ধ করুন।']},
    {id:'paneer',name:'Paneer Butter Masala',bn:'পনির বাটার মসলা',category:'indian',time:'35 min',level:'Medium',tag:'North Indian',image:'https://d1w7312wesee68.cloudfront.net/L9vCLBiDVXZWRcwPXoGzuTR8EAsH0ORgo172RvYXKls/ext%3Awebp/quality%3A85/plain/s3%3A/toast-sites-resources-prod/restaurantImages/81effb64-3a98-4eee-ba10-f3b20ff68c45/ChatGPTImageJun23202603_14_42PM.png',desc:'Paneer cubes in a velvety tomato, butter and cashew gravy.',descBn:'মাখন, টমেটো ও কাজুর মসৃণ গ্রেভিতে পনিরের টুকরো।',serves:4,ingredients:['250 g paneer','3 tomatoes','10 cashews','1 tbsp butter','1 tsp garam masala','Cream, ginger and garlic'],ingredientsBn:['২৫০ গ্রাম পনির','৩টি টমেটো','১০টি কাজু','১ টেবিল চামচ মাখন','১ চা চামচ গরম মশলা','ক্রিম, আদা ও রসুন'],steps:['Soak cashews; blend with cooked tomatoes into a smooth paste.','Heat butter, sauté ginger-garlic and add the paste.','Cook with spices until glossy.','Add paneer and a little water; simmer gently.','Finish with cream and serve with naan or rice.'],stepsBn:['কাজু ভিজিয়ে সেদ্ধ টমেটোর সঙ্গে মিহি পেস্ট করুন।','মাখনে আদা-রসুন ভেজে পেস্ট দিন।','মশলা দিয়ে তেল ছাড়া পর্যন্ত কষান।','পনির ও অল্প জল দিয়ে ফুটিয়ে নিন।','ক্রিম দিয়ে নান বা ভাতের সঙ্গে পরিবেশন করুন।']},
    {id:'khichuri',name:'Bhuni Khichuri',bn:'ভুনা খিচুড়ি',category:'bengali',time:'45 min',level:'Medium',tag:'Monsoon favourite',image:'https://cdn.dhakapost.com/media/imgAll/BG/2021May/khichuri-1-20210619150026.jpg',desc:'Toasted moong dal and rice cooked with vegetables and Bengali spices.',descBn:'ভাজা মুগ ডাল, চাল, সবজি ও বাঙালি মশলায় তৈরি ভুনা খিচুড়ি।',serves:4,ingredients:['1 cup gobindobhog or basmati rice','3/4 cup moong dal','Mixed vegetables','Ginger, cumin and bay leaf','Ghee and salt'],ingredientsBn:['১ কাপ গোবিন্দভোগ বা বাসমতি চাল','৩/৪ কাপ মুগ ডাল','মিশ্র সবজি','আদা, জিরে ও তেজপাতা','ঘি ও নুন'],steps:['Dry-roast moong dal until fragrant; rinse rice and dal.','Temper ghee with bay leaf and cumin.','Add ginger and vegetables, then rice and dal.','Add hot water and salt; cook until soft but not mushy.','Finish with ghee and serve hot.'],stepsBn:['মুগ ডাল শুকনো কড়াইয়ে ভেজে ধুয়ে নিন; চালও ধুয়ে নিন।','ঘিয়ে তেজপাতা ও জিরে ফোড়ন দিন।','আদা ও সবজি দিয়ে চাল-ডাল মেশান।','গরম জল ও নুন দিয়ে নরম হওয়া পর্যন্ত রান্না করুন।','ঘি দিয়ে গরম পরিবেশন করুন।']},
    {id:'cholar',name:'Cholar Dal',bn:'ছোলার ডাল',category:'bengali',time:'35 min',level:'Easy',tag:'Festive Bengali',image:'https://www.mygingergarlickitchen.com/wp-content/rich-markup-images/1x1/1x1-cholar-dal-bengali-style-bengal-gram.jpg',desc:'Bengal gram lentils with coconut, raisins and fragrant whole spices.',descBn:'নারকেল, কিশমিশ ও গোটা গরম মশলায় বাঙালি ছোলার ডাল।',serves:4,ingredients:['1 cup chana dal','2 tbsp coconut pieces','1 tbsp raisins','Ginger, cumin and bay leaf','Ghee, turmeric and salt'],ingredientsBn:['১ কাপ ছোলার ডাল','২ টেবিল চামচ নারকেল কুচি','১ টেবিল চামচ কিশমিশ','আদা, জিরে ও তেজপাতা','ঘি, হলুদ ও নুন'],steps:['Soak dal and pressure-cook until tender but whole.','Fry coconut pieces until golden.','Temper ghee with bay leaf and cumin; add ginger.','Add dal, turmeric, salt, raisins and coconut; simmer.','Finish with garam masala and ghee.'],stepsBn:['ডাল ভিজিয়ে দানা অক্ষত রেখে সিদ্ধ করুন।','নারকেল কুচি সোনালি করে ভাজুন।','ঘিয়ে তেজপাতা, জিরে ও আদা ফোড়ন দিন।','ডাল, হলুদ, নুন, কিশমিশ ও নারকেল দিয়ে ফুটান।','গরম মশলা ও ঘি দিয়ে নামান।']},
    {id:'dosa',name:'Masala Dosa',bn:'মসলা দোসা',category:'vegetarian',time:'40 min',level:'Medium',tag:'South Indian',image:'https://jaiindiankitchen.com/media/products/masala-dosa-jai-indian-kitchen.jpeg',desc:'Crisp fermented rice-lentil crepe filled with gently spiced potato masala.',descBn:'মশলাদার আলুর পুরে ভরা মুচমুচে চাল-ডালের দোসা।',serves:4,ingredients:['Dosa batter','4 boiled potatoes','1 onion','Mustard seeds and curry leaves','Turmeric and green chilli'],ingredientsBn:['দোসার ব্যাটার','৪টি সেদ্ধ আলু','১টি পেঁয়াজ','সরষে ও কারিপাতা','হলুদ ও কাঁচালঙ্কা'],steps:['Mash boiled potatoes roughly.','Temper mustard seeds and curry leaves; sauté onion and chilli.','Add potato, turmeric and salt; mix the filling.','Spread batter thinly on a hot greased tawa.','Add filling, fold and serve with chutney and sambar.'],stepsBn:['সেদ্ধ আলু হালকা চটকে নিন।','সরষে ও কারিপাতা ফোড়ন দিয়ে পেঁয়াজ-লঙ্কা ভাজুন।','আলু, হলুদ ও নুন দিয়ে পুর তৈরি করুন।','গরম তাওয়ায় ব্যাটার পাতলা করে ছড়ান।','পুর দিয়ে মুড়ে চাটনি ও সাম্বারের সঙ্গে পরিবেশন করুন।']},
    {id:'gulab',name:'Gulab Jamun',bn:'গুলাব জামুন',category:'dessert',time:'45 min',level:'Medium',tag:'Sweet treat',image:'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_400/RX_THUMBNAIL/IMAGES/VENDOR/2025/12/4/c452ecca-3f91-4958-88d6-850d7da45238_207616%20%281%29.jpg',desc:'Soft milk-solid dumplings soaked in cardamom and rose scented syrup.',descBn:'এলাচ ও গোলাপজলে সুগন্ধি চিনির রসে ডোবা নরম মিষ্টি।',serves:6,ingredients:['1 cup milk powder','3 tbsp flour','2 tbsp ghee','Milk as needed','1 cup sugar','Cardamom and rose water'],ingredientsBn:['১ কাপ মিল্ক পাউডার','৩ টেবিল চামচ ময়দা','২ টেবিল চামচ ঘি','প্রয়োজনমতো দুধ','১ কাপ চিনি','এলাচ ও গোলাপ জল'],steps:['Make a soft dough with milk powder, flour, ghee and a little milk.','Prepare a light sugar syrup with cardamom.','Shape small smooth balls without cracks.','Fry slowly on low-medium heat until evenly golden.','Soak in warm syrup for at least 30 minutes.'],stepsBn:['মিল্ক পাউডার, ময়দা, ঘি ও দুধ দিয়ে নরম মণ্ড তৈরি করুন।','এলাচ দিয়ে হালকা চিনির রস বানান।','ফাটল ছাড়া ছোট গোল বল তৈরি করুন।','কম-মাঝারি আঁচে সোনালি করে ভাজুন।','গরম রসে অন্তত ৩০ মিনিট ভিজিয়ে রাখুন।']},
    {id:'dal',name:'Dal Tadka',bn:'ডাল তড়কা',category:'vegetarian',time:'30 min',level:'Easy',tag:'Everyday favourite',image:'https://www.hall12canteen.in/images/dal-tadka.jpg',desc:'Comforting yellow lentils finished with a sizzling garlic and cumin tempering.',descBn:'রসুন ও জিরের ফোড়নে সুগন্ধি আরামদায়ক ডাল তড়কা।',serves:4,ingredients:['1 cup mixed lentils','1 tomato','1 onion','Garlic and cumin','Turmeric, chilli and coriander'],ingredientsBn:['১ কাপ মিশ্র ডাল','১টি টমেটো','১টি পেঁয়াজ','রসুন ও জিরে','হলুদ, লঙ্কা ও ধনেপাতা'],steps:['Wash and pressure-cook lentils with turmeric until soft.','Sauté onion, tomato and spices.','Mix cooked lentils into the masala and simmer.','Heat ghee; fry cumin, garlic and dried chilli.','Pour tempering over dal and garnish with coriander.'],stepsBn:['ডাল ধুয়ে হলুদ দিয়ে নরম করে সিদ্ধ করুন।','পেঁয়াজ, টমেটো ও মশলা ভাজুন।','সিদ্ধ ডাল মিশিয়ে ফুটিয়ে নিন।','ঘিয়ে জিরে, রসুন ও শুকনো লঙ্কা ভাজুন।','ডালের ওপর ফোড়ন দিয়ে ধনেপাতা দিন।']}
  ];

  // Load published recipes from Supabase and merge them with the built-in starter recipes.
  // The public page previously rendered only this hard-coded array, so admin-created
  // recipes could be saved and published successfully yet never appear on the homepage.
  async function loadPublishedRecipes(){
    const db=window.rannaRongSupabase;
    if(!db)return;
    try{
      const [categoryResult,recipeResult]=await Promise.all([
        db.from('categories').select('id,slug,name_en,name_bn'),
        db.from('recipes').select('id,category_id,slug,title_en,title_bn,description_en,description_bn,image_url,prep_time,cook_time,difficulty,servings,is_published').eq('is_published',true).order('created_at',{ascending:false})
      ]);
      if(categoryResult.error)throw categoryResult.error;
      if(recipeResult.error)throw recipeResult.error;
      const categoryById=new Map((categoryResult.data||[]).map(c=>[String(c.id),c]));
      const published=(recipeResult.data||[]).map(row=>{
        const category=categoryById.get(String(row.category_id));
        const rawCategory=(category?.slug||category?.name_en||'').toLowerCase();
        const categoryKey=rawCategory.includes('dessert')||rawCategory.includes('sweet')?'dessert':rawCategory.includes('veget')?'vegetarian':rawCategory.includes('indian')?'indian':'bengali';
        const norm=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
        const candidates=[row.slug,row.title_en,row.title_bn].map(norm).filter(Boolean);
        const fallback=recipes.find(item=>{
          const keys=[item.id,item.name,item.bn].map(norm);
          return candidates.some(candidate=>keys.includes(candidate));
        });
        return {
          id:'db-'+row.id,dbId:row.id,name:row.title_en||row.slug,bn:row.title_bn||row.title_en||row.slug,
          category:categoryKey,time:(Number(row.prep_time||0)+Number(row.cook_time||0))+' min',
          level:row.difficulty||fallback?.level||'Easy',tag:category?.name_en||fallback?.tag||'RannaRong recipe',
          image:row.image_url||fallback?.image||recipeImageFallback,
          desc:row.description_en||fallback?.desc||'',descBn:row.description_bn||fallback?.descBn||row.description_en||'',
          serves:Number(row.servings||fallback?.serves||2),
          ingredients:fallback?.ingredients||[],ingredientsBn:fallback?.ingredientsBn||[],
          steps:fallback?.steps||[],stepsBn:fallback?.stepsBn||[]
        };
      });
      if(published.length){
        const ids=published.map(r=>r.dbId);
        const [ingredientResult,stepResult]=await Promise.all([
          db.from('ingredients').select('recipe_id,ingredient_en,ingredient_bn,quantity_en,quantity_bn,sort_order').in('recipe_id',ids).order('sort_order'),
          db.from('recipe_steps').select('recipe_id,instruction_en,instruction_bn,step_number').in('recipe_id',ids).order('step_number')
        ]);
        if(ingredientResult.error)throw ingredientResult.error;
        if(stepResult.error)throw stepResult.error;
        for(const recipe of published){
          const ing=(ingredientResult.data||[]).filter(x=>String(x.recipe_id)===String(recipe.dbId));
          const steps=(stepResult.data||[]).filter(x=>String(x.recipe_id)===String(recipe.dbId));
          recipe.ingredients=ing.map(x=>[x.quantity_en,x.ingredient_en].filter(Boolean).join(' '));
          recipe.ingredientsBn=ing.map(x=>[x.quantity_bn,x.ingredient_bn].filter(Boolean).join(' '));
          recipe.steps=steps.map(x=>x.instruction_en||'').filter(Boolean);
          recipe.stepsBn=steps.map(x=>x.instruction_bn||x.instruction_en||'').filter(Boolean);
        }
      }
      // Once Supabase responds successfully, the database is the source of truth.
      // Do not keep the hard-coded starter list visible: it bypasses is_published
      // and can make unpublished recipes appear on the public website.
      recipes.splice(0,recipes.length,...published);
      renderCards();
    }catch(error){
      console.error('Could not load published RannaRong recipes:',error);
      showToast('Some recipes could not be loaded. Please refresh.');
    }
  }

  async function loadOrderSettings(){
    const db=window.rannaRongSupabase;
    if(!db)return;
    try{
      const {data,error}=await db.from('site_settings').select('key,value').in('key',['whatsapp_order_number','orders_enabled']);
      if(error)throw error;
      const settings=Object.fromEntries((data||[]).map(x=>[x.key,x.value]));
      const number=String(settings.whatsapp_order_number||orderWhatsappNumber).replace(/\D/g,'');
      if(number.length>=10&&number.length<=15)orderWhatsappNumber=number;
      ordersEnabled=settings.orders_enabled!=='false';
      renderCards();
    }catch(error){
      // Keep the approved default number available until the optional settings table is installed.
      console.warn('WhatsApp settings unavailable; using default order number.',error);
    }
  }
  function orderUrl(recipe){
    const message=[
      'Hello RannaRong! I would like to place an order.',
      '',
      'Recipe: '+recipe.name+' ('+recipe.bn+')',
      'Quantity: ',
      'Customer name: ',
      'Delivery address: ',
      'Special instructions: '
    ].join('\n');
    return 'https://wa.me/'+orderWhatsappNumber+'?text='+encodeURIComponent(message);
  }
  function openOrder(recipe){
    if(!ordersEnabled){showToast(t('Online orders are currently unavailable.','এই মুহূর্তে অর্ডার নেওয়া হচ্ছে না।'));return;}
    window.open(orderUrl(recipe),'_blank','noopener,noreferrer');
  }

  function showToast(message) { toast.textContent=message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2500); }
  function t(en,bn){return language==='bn'?bn:en;}
  function renderCards(){
    const query=search.value.trim().toLocaleLowerCase();
    const matching=recipes.filter(r=>(activeFilter==='all'||r.category===activeFilter)&&(!query||[r.name,r.bn,r.desc,r.descBn,r.tag].join(' ').toLocaleLowerCase().includes(query)));
    const visible=document.body.classList.contains('rr-guest-mode')?matching.slice(0,4):matching;
    grid.innerHTML=visible.map(r=>`<article class="recipe-card" data-category="${r.category}"><div class="recipe-photo"><img src="${r.image}" alt="${r.name}" loading="lazy"><span class="recipe-tag">${r.tag}</span><button class="save-button" data-save="${r.id}" aria-label="Save ${r.name}">♡</button></div><div class="recipe-body"><div class="recipe-meta"><span>◷ ${r.time.toUpperCase()}</span><span>${r.level.toUpperCase()}</span></div><h3>${r.name} <span>${r.bn}</span></h3><p>${t(r.desc,r.descBn)}</p><button class="recipe-link" data-open-recipe="${r.id}">${t('View recipe ↗','রেসিপি দেখুন ↗')}</button>${ordersEnabled?'<button class="rr-order-button" data-order-recipe="'+r.id+'">'+t('Order Now via WhatsApp','WhatsApp-এ অর্ডার করুন')+'</button>':''}</div></article>`).join('');
    $('#noResults').hidden=visible.length>0;
    $$('img',grid).forEach(bindImageFallback);
  }
  function setLanguage(next){
    language=next; document.documentElement.lang=language; document.body.classList.toggle('bn',language==='bn');
    $$('[data-en][data-bn]').forEach(el=>el.innerHTML=el.dataset[language]);
    $('#languageSwitch').innerHTML=language==='en'?'<span>বাংলা</span><span class="globe">◎</span>':'<span>English</span><span class="globe">◎</span>';
    search.placeholder=language==='en'?'Search a recipe...':'রেসিপি খুঁজুন...'; renderCards();
  }
  $('#languageSwitch').addEventListener('click',()=>setLanguage(language==='en'?'bn':'en'));
  $('#menuToggle').addEventListener('click',()=>{const open=$('#mainNav').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open));});
  $$('#mainNav a').forEach(a=>a.addEventListener('click',()=>{$('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');}));
  function filterTo(value){activeFilter=value;chips.forEach(c=>c.classList.toggle('active',c.dataset.filter===value));renderCards();$('#recipes').scrollIntoView({behavior:'smooth'});}
  chips.forEach(chip=>chip.addEventListener('click',()=>filterTo(chip.dataset.filter)));
  $$('.category-card').forEach(card=>card.addEventListener('click',()=>filterTo(card.dataset.filter)));
  search.addEventListener('input',renderCards);

  function ensureModal(){
    if($('#recipeModal'))return;
    const modal=document.createElement('div'); modal.id='recipeModal'; modal.className='rr-modal'; modal.hidden=true;
    modal.innerHTML=`<div class="rr-modal-backdrop" data-close-modal></div><section class="rr-modal-panel" role="dialog" aria-modal="true" aria-labelledby="rrTitle"><button class="rr-close" aria-label="Close" data-close-modal>×</button><div id="rrModalContent"></div></section>`;
    document.body.append(modal); modal.addEventListener('click',e=>{if(e.target.closest('[data-close-modal]'))closeModal();}); document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  }
  function closeModal(){const m=$('#recipeModal');if(m){m.hidden=true;document.body.classList.remove('modal-open');}}
  function openRecipe(id){
    const r=recipes.find(x=>x.id===id);if(!r)return;ensureModal();const ingredients=t(r.ingredients,r.ingredientsBn),steps=t(r.steps,r.stepsBn);
    $('#rrModalContent').innerHTML=`<img class="rr-modal-image" src="${r.image}" alt="${r.name}"><div class="rr-modal-copy"><div class="eyebrow"><span></span>${r.tag}</div><h2 id="rrTitle">${language==='bn'?r.bn:r.name}</h2><p class="rr-description">${t(r.desc,r.descBn)}</p><div class="rr-facts"><span>◷ ${r.time}</span><span>${t('Difficulty','কঠিনতা')}: ${t(r.level,r.level==='Easy'?'সহজ':'মাঝারি')}</span><span>${t('Serves','পরিবেশন')}: ${r.serves}</span></div><h3>${t('Ingredients','উপকরণ')}</h3><ul class="rr-ingredients">${ingredients.map(x=>`<li>${x}</li>`).join('')}</ul><h3>${t('Method','রান্নার পদ্ধতি')}</h3><ol class="rr-steps">${steps.map(x=>`<li>${x}</li>`).join('')}</ol><button class="button button-primary rr-print" id="printRecipe">${t('Print recipe','রেসিপি প্রিন্ট করুন')} ↗</button>${ordersEnabled?'<button class="rr-order-button rr-modal-order" id="rrOrderNow">'+t('Order Now via WhatsApp','WhatsApp-এ অর্ডার করুন')+'</button>':''}</div>`;
    bindImageFallback($('.rr-modal-image'));
    $('#recipeModal').hidden=false;document.body.classList.add('modal-open');$('#printRecipe').addEventListener('click',()=>window.print());const orderButton=$('#rrOrderNow');if(orderButton)orderButton.addEventListener('click',()=>openOrder(r));
  }
  grid.addEventListener('click',e=>{const order=e.target.closest('[data-order-recipe]');if(order){const recipe=recipes.find(x=>x.id===order.dataset.orderRecipe);if(recipe)openOrder(recipe);return;}const open=e.target.closest('[data-open-recipe]');if(open){openRecipe(open.dataset.openRecipe);return;}const save=e.target.closest('[data-save]');if(save){const id=save.dataset.save;let fav=JSON.parse(localStorage.getItem('rr-favourites')||'[]');fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];localStorage.setItem('rr-favourites',JSON.stringify(fav));save.classList.toggle('saved',fav.includes(id));save.textContent=fav.includes(id)?'♥':'♡';showToast(t('Favourites saved on this device.','এই ডিভাইসে পছন্দের তালিকায় রাখা হয়েছে।'));}});
  // Make the category CTA reliably jump to the full category cards.
  const discover=$('.center-action a');if(discover)discover.addEventListener('click',e=>{e.preventDefault();$('#categories').scrollIntoView({behavior:'smooth'});showToast(t('Choose a category to explore its recipes.','রেসিপি দেখতে একটি বিভাগ বেছে নিন।'));});
  setLanguage('en');
  loadPublishedRecipes();
  loadOrderSettings();
})();
