// Standalone, browser-only simulation. Never use it as a production API.
const KEY = 'farmnivaas_vercel_demo_v3';
const PASSWORD = 'Farm@123';
const seed = () => ({
  users: [
    {id:'customer-1',name:'Aarav Patil',email:'customer@farmnivaas.demo',role:'CUSTOMER'},
    {id:'owner-1',name:'Siddhi Desai',email:'owner@farmnivaas.demo',role:'OWNER'},
    {id:'admin-1',name:'FarmNivaas Admin',email:'admin@farmnivaas.demo',role:'ADMIN'}
  ],
  registrations:{},
  properties:[
    {id:'demo-green-valley',name:'Green Valley Retreat',location:'Panhala, Kolhapur',pricePerNight:8000,bedrooms:3,bathrooms:4,amenities:['Pool','Garden','Bonfire'],description:'Peaceful hillside retreat with garden views.', imageUrl:'/assets/green-valley.webp'},
    {id:'demo-mango-grove',name:'Mango Grove Estate',location:'Radhanagari, Kolhapur',pricePerNight:6500,bedrooms:2,bathrooms:2,amenities:['Mango orchard','Garden','Parking'],description:'Cosy farmhouse surrounded by mango trees.', imageUrl:'/assets/mango-grove.webp'},
    {id:'demo-orchard-house',name:'Orchard House',location:'Ajara, Kolhapur',pricePerNight:10000,bedrooms:4,bathrooms:3,amenities:['Pool','BBQ','Private lawn'],description:'Spacious family farmhouse with outdoor dining.', imageUrl:'/assets/orchard-house.webp'}
  ].map(p=>({...p,ownerId:'owner-1',status:'APPROVED',photos:[]})),
  bookings:[], refunds:[]
});
function db(){try{return JSON.parse(localStorage.getItem(KEY))||seed()}catch{return seed()}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{fail('Browser demo storage is full. Try removing photos or resetting demo data.',507)}}
function fail(error,status=400){const e=new Error(error);e.response={status,data:{error}};throw e}
const id=prefix=>prefix+'-'+crypto.randomUUID().slice(0,8);
const safeUser=({id,name,email,role})=>({id,name,email,role});
const bookingView=(s,b)=>({...b,property:s.properties.find(p=>p.id===b.propertyId),customer:s.users.find(u=>u.id===b.customerId)});
const propView=(s,p)=>({...p,photos:p.photos.map(({id})=>({id})),owner:safeUser(s.users.find(u=>u.id===p.ownerId))});
function photoData(encoded){if(typeof encoded!=='string'||encoded.length>2800000)fail('Choose images no larger than 2 MB.');let mime=encoded.startsWith('/9j/')?'image/jpeg':encoded.startsWith('iVBORw0KGgo')?'image/png':encoded.startsWith('UklGR')?'image/webp':null;if(!mime)fail('Only JPG, PNG and WebP images are supported.');return 'data:'+mime+';base64,'+encoded}
async function compress(encoded){
  const raw=photoData(encoded);
  try{const img=new Image();img.src=raw;await img.decode();const scale=Math.min(1,900/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/webp',0.75)}catch{fail('Photo could not be decoded.')}
}
async function photos(items=[]){if(!Array.isArray(items)||items.length>5)fail('Choose up to five photos.');return Promise.all(items.map(async item=>({id:id('photo'),url:await compress(item)})))}
export function demoPhotoUrl(pid,photoId){return db().properties.find(p=>p.id===pid)?.photos.find(p=>p.id===photoId)?.url||'/farmnivaas-logo.png'}
export async function demoAdapter(config){
  const s=db(), path=config.url, method=config.method.toUpperCase(), body=typeof config.data==='string'?JSON.parse(config.data):config.data||{};
  const reply=(data,status=200)=>({data,status,statusText:'OK',headers:{},config});
  const auth=localStorage.getItem('fn_token'), user=s.users.find(u=>u.id===auth);
  const who=(...roles)=>{if(!user)fail('Please sign in first.',401);if(roles.length&&!roles.includes(user.role))fail('Switch to the appropriate demo account.',403);return user};
  const managed=(pid)=>{const u=who('OWNER','ADMIN');const p=s.properties.find(p=>p.id===pid);if(!p||(u.role==='OWNER'&&p.ownerId!==u.id))fail('Property not found.',404);if(u.role==='OWNER'&&!s.registrations[u.id])fail('Complete the ₹99 demo owner fee first.');return p};
  if(method==='POST'&&path==='/auth/login'){
    const u=s.users.find(u=>u.email===String(body.email).toLowerCase());if(!u||body.password!==PASSWORD)fail('Use a demo account and password Farm@123.',401);
    return reply({token:u.id,user:safeUser(u)});
  }
  if(method==='POST'&&path==='/auth/register'){
    const email=String(body.email).toLowerCase();if(!email.endsWith('@farmnivaas.demo'))fail('Use a fictional email ending in @farmnivaas.demo.');
    if(body.password!==PASSWORD)fail('Use the demo password Farm@123. No real passwords, please.');
    if(!['OWNER','CUSTOMER'].includes(body.role)||s.users.some(u=>u.email===email))fail('Choose a new fictional demo account.');
    const u={id:id('user'),name:String(body.name||'Demo user').slice(0,100),email,role:body.role};s.users.push(u);save(s);return reply({token:u.id,user:safeUser(u)},201);
  }
  if(path==='/auth/owner-registration'){const u=who('OWNER');return reply({feePaise:9900,currency:'INR',receipt:s.registrations[u.id]||null})}
  if(path==='/auth/owner-registration/demo-payment'){const u=who('OWNER');s.registrations[u.id]??={ownerId:u.id,amountPaise:9900,method:'DEMO_PAYMENT',currency:'INR',recordedAt:new Date().toISOString()};save(s);return reply(s.registrations[u.id])}
  if(path==='/properties'&&method==='GET')return reply(s.properties.filter(p=>p.status==='APPROVED').map(p=>propView(s,p)));
  if(path==='/properties/mine'){const u=who('OWNER','ADMIN');return reply(s.properties.filter(p=>u.role==='ADMIN'||p.ownerId===u.id).map(p=>propView(s,p)))}
  if(path==='/properties'&&method==='POST'){
    const u=who('OWNER','ADMIN'),ownerId=u.role==='ADMIN'?body.ownerId:u.id;
    if(!s.users.some(u=>u.id===ownerId&&u.role==='OWNER')||!s.registrations[ownerId])fail('Select a registered owner (₹99 demo fee completed).');
    if(String(body.name).trim().length<3||String(body.location).trim().length<3||!(Number(body.pricePerNight)>0))fail('Enter a property name, location and positive nightly rate.');
    const p={id:id('property'),ownerId,status:'PENDING',name:String(body.name),location:String(body.location),description:String(body.description||''),pricePerNight:Number(body.pricePerNight),bedrooms:Number(body.bedrooms),bathrooms:Number(body.bathrooms),amenities:body.amenities||[],photos:await photos(body.photos),imageUrl:'/assets/green-valley.webp'};
    s.properties.unshift(p);save(s);return reply(propView(s,p),201)
  }
  let m=path.match(/^\/properties\/([^/]+)\/photos(?:\/([^/]+))?(\/private)?$/);
  if(m){const p=managed(m[1]);if(method==='GET'){const x=p.photos.find(x=>x.id===m[2]);if(!x)fail('Photo not found',404);return reply(await (await fetch(x.url)).blob())}if(method==='POST'){const list=await photos(body.photos);if(p.photos.length+list.length>5)fail('A property can have up to five photos.');p.photos.push(...list)}else if(method==='DELETE'){p.photos=p.photos.filter(x=>x.id!==m[2])}else fail('Photo action unavailable');if(user.role==='OWNER')p.status='PENDING';save(s);return reply(propView(s,p))}
  if(path==='/admin/owners'){who('ADMIN');return reply(s.users.filter(u=>u.role==='OWNER'&&s.registrations[u.id]).map(safeUser))}
  m=path.match(/^\/admin\/properties\/([^/]+)\/verification$/);
  if(m){who('ADMIN');const p=s.properties.find(p=>p.id===m[1]);if(!p||!['APPROVED','REJECTED'].includes(body.status))fail('Invalid property decision');p.status=body.status;save(s);return reply(propView(s,p))}
  if(path==='/bookings/mine'){const u=who();return reply(s.bookings.filter(b=>u.role==='ADMIN'||u.role==='CUSTOMER'&&b.customerId===u.id||u.role==='OWNER'&&s.properties.find(p=>p.id===b.propertyId)?.ownerId===u.id).map(b=>bookingView(s,b)))}
  if(path==='/bookings'&&method==='POST'){
    const u=who('CUSTOMER'),p=s.properties.find(p=>p.id===body.propertyId&&p.status==='APPROVED');if(!p)fail('Property unavailable');
    const start=Date.parse(body.checkIn),end=Date.parse(body.checkOut),nights=(end-start)/86400000;
    if(!Number.isFinite(nights)||nights<1||nights>60||body.checkIn<new Date().toISOString().slice(0,10))fail('Choose future check-in and valid check-out dates (1–60 nights).');
    if(s.bookings.some(b=>b.propertyId===p.id&&['PENDING_OWNER','CONFIRMED'].includes(b.status)&&b.checkIn<body.checkOut&&b.checkOut>body.checkIn))fail('Selected dates are unavailable.');
    const total=p.pricePerNight*nights,b={id:id('booking'),customerId:u.id,propertyId:p.id,checkIn:body.checkIn,checkOut:body.checkOut,guests:Number(body.guests),nights,totalAmount:total,commissionAmount:total*0.1,ownerAmount:total*0.9,status:'PENDING_OWNER',paymentStatus:'UNPAID'};s.bookings.unshift(b);save(s);return reply(bookingView(s,b),201)
  }
  m=path.match(/^\/bookings\/([^/]+)\/([^/]+)$/);
  if(m){const u=who(),b=s.bookings.find(b=>b.id===m[1]),action=m[2];if(!b)fail('Booking not found');const owner=u.role==='OWNER'&&s.properties.find(p=>p.id===b.propertyId)?.ownerId===u.id,customer=u.role==='CUSTOMER'&&b.customerId===u.id;
    if(['approve','reject'].includes(action)&&owner&&b.status==='PENDING_OWNER')b.status=action==='approve'?'CONFIRMED':'REJECTED';
    else if(action==='pay'&&customer&&b.status==='CONFIRMED'&&b.paymentStatus==='UNPAID')b.paymentStatus='PAID';
    else if(action==='cancel'&&(owner||customer||u.role==='ADMIN')&&['CONFIRMED','PENDING_OWNER'].includes(b.status)){b.status='CANCELLED';if(b.paymentStatus==='PAID')s.refunds.unshift({id:id('refund'),bookingId:b.id,amount:b.totalAmount,status:'PENDING'})}
    else fail('Action is not available for this booking.',403);save(s);return reply(bookingView(s,b))
  }
  if(path==='/admin/refunds'){who('ADMIN');return reply(s.refunds)}
  m=path.match(/^\/admin\/refunds\/([^/]+)$/);
  if(m){who('ADMIN');const r=s.refunds.find(r=>r.id===m[1]);if(!r||r.status!=='PENDING'||!['PROCESSED','REJECTED'].includes(body.status))fail('Invalid refund action');r.status=body.status;if(r.status==='PROCESSED')s.bookings.find(b=>b.id===r.bookingId).paymentStatus='REFUNDED';save(s);return reply(r)}
  if(path==='/admin/reports/commissions'){who('ADMIN');const rows=s.bookings.filter(b=>b.status==='CONFIRMED'&&b.paymentStatus==='PAID');return reply({bookingCount:rows.length,gross:rows.reduce((n,b)=>n+b.totalAmount,0),commission:rows.reduce((n,b)=>n+b.commissionAmount,0)})}
  fail('Demo endpoint not available: '+path,404)
}
export function resetDemo(){[KEY,'fn_token','fn_role','fn_user'].forEach(k=>localStorage.removeItem(k));location.reload()}
