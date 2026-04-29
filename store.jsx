/* ── store.jsx — Data store + navigation ── */
const {createContext,useContext,useReducer,useEffect,useCallback,useState} = React;

const STORAGE_KEY = 'venta_mis_cosas_v1';

const PLATFORMS_CONFIG = {
  wallapop:{id:'wallapop',name:'Wallapop',initial:'W',color:'#59C3C3'},
  vinted:  {id:'vinted',  name:'Vinted',  initial:'V',color:'#007982'},
  ebay:    {id:'ebay',    name:'eBay',    initial:'e',color:'#e53238'},
  facebook:{id:'facebook',name:'Facebook',initial:'f',color:'#1877F2'},
  depop:   {id:'depop',  name:'Depop',   initial:'D',color:'#ff2300'},
};
const CATEGORIES=['Ropa mujer','Ropa hombre','Calzado','Electrónica','Hogar','Libros','Deportes','Juguetes','Accesorios','Vehículos','Otros'];
const CONDITIONS=['Nuevo con etiqueta','Nuevo sin etiqueta','Muy bueno','Bueno','Aceptable'];

const INITIAL={
  onboardingDone:false, user:null, products:[], notifications:[],
  settings:{
    platforms:{
      wallapop:{connected:false,username:''},vinted:{connected:false,username:''},
      ebay:{connected:false,username:''},facebook:{connected:false,username:''},depop:{connected:false,username:''},
    },
    defaultPlatforms:['wallapop'],
  }
};

function reducer(state,action){
  switch(action.type){
    case 'ONBOARDING_DONE': return{...state,onboardingDone:true};
    case 'SET_USER': return{...state,user:action.user};
    case 'ADD_PRODUCT': return{...state,products:[action.product,...state.products]};
    case 'UPDATE_PRODUCT': return{...state,products:state.products.map(p=>p.id===action.product.id?{...p,...action.product}:p)};
    case 'DELETE_PRODUCT': return{...state,products:state.products.filter(p=>p.id!==action.id)};
    case 'MARK_SOLD':{
      const prods=state.products.map(p=>p.id===action.id?{...p,status:'sold',soldAt:new Date().toISOString(),soldPrice:action.price||p.price}:p);
      const sold=prods.find(p=>p.id===action.id);
      return{...state,products:prods,notifications:[{id:`n${Date.now()}`,type:'sold',icon:'🎉',text:`¡Vendido! ${sold?.title} por ${sold?.soldPrice}€`,createdAt:new Date().toISOString(),read:false},...state.notifications]};
    }
    case 'ADD_NOTIF': return{...state,notifications:[action.n,...state.notifications]};
    case 'READ_NOTIFS': return{...state,notifications:state.notifications.map(n=>({...n,read:true}))};
    case 'UPDATE_SETTINGS': return{...state,settings:{...state.settings,...action.s}};
    case 'CONNECT_PLATFORM': return{...state,settings:{...state.settings,platforms:{...state.settings.platforms,[action.platform]:{connected:true,username:action.username}}}};
    case 'DISCONNECT_PLATFORM': return{...state,settings:{...state.settings,platforms:{...state.settings.platforms,[action.platform]:{connected:false,username:''}}}};
    case 'SEED': return{...state,products:action.products,notifications:action.notifications};
    default: return state;
  }
}

const StoreCtx=createContext(null);
const NavCtx=createContext(null);

function StoreProvider({children}){
  const [state,dispatch]=useReducer(reducer,null,()=>{
    try{const s=localStorage.getItem(STORAGE_KEY);if(s)return{...INITIAL,...JSON.parse(s)};}catch{}
    return INITIAL;
  });
  useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{}},[state]);
  return React.createElement(StoreCtx.Provider,{value:{state,dispatch}},children);
}

function NavProvider({children}){
  const [stack,setStack]=useState([{screen:'boot',params:{}}]);
  const navigate=useCallback((screen,params={})=>setStack(s=>[...s,{screen,params}]),[]);
  const goBack=useCallback(()=>setStack(s=>s.length>1?s.slice(0,-1):s),[]);
  const replace=useCallback((screen,params={})=>setStack(s=>[...s.slice(0,-1),{screen,params}]),[]);
  const resetTo=useCallback((screen,params={})=>setStack([{screen,params}]),[]);
  const current=stack[stack.length-1];
  return React.createElement(NavCtx.Provider,{value:{current,navigate,goBack,replace,resetTo,canGoBack:stack.length>1}},children);
}

function useStore(){return useContext(StoreCtx);}
function useNav(){return useContext(NavCtx);}

function genId(){return Date.now().toString(36)+Math.random().toString(36).substr(2,5);}
function timeAgo(d){
  if(!d)return'';const diff=Math.floor((Date.now()-new Date(d))/1000);
  if(diff<60)return'Ahora mismo';if(diff<3600)return`Hace ${Math.floor(diff/60)}m`;
  if(diff<86400)return`Hace ${Math.floor(diff/3600)}h`;if(diff<604800)return`Hace ${Math.floor(diff/86400)}d`;
  return new Date(d).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
}
function fmtPrice(p){return`${Number(p).toFixed(0)}€`;}

function makeDemoData(){
  const now=Date.now();
  const products=[
    {id:genId(),title:'Chaqueta vaquera azul mujer talla M',description:'Chaqueta denim en muy buen estado. Sin manchas ni roturas. Talla M. Marca Zara.',category:'Ropa mujer',condition:'Muy bueno',price:35,minPrice:25,images:[],platforms:{wallapop:{status:'active',views:42},vinted:{status:'active',views:18},facebook:{status:'active',views:31}},selectedPlatforms:['wallapop','vinted','facebook'],status:'active',tags:['chaqueta','denim','zara','mujer'],createdAt:new Date(now-7200000).toISOString()},
    {id:genId(),title:'Zapatillas Nike Air Max 90 talla 43',description:'Nike Air Max 90 blancas con gris. Uso moderado, buen estado general. Talla 43 EU.',category:'Calzado',condition:'Bueno',price:55,minPrice:40,images:[],platforms:{wallapop:{status:'active',views:24},ebay:{status:'error',error:'Categoría incorrecta'}},selectedPlatforms:['wallapop','ebay'],status:'active',tags:['nike','air max','zapatillas'],createdAt:new Date(now-86400000).toISOString()},
    {id:genId(),title:'Cámara analógica Olympus OM-10',description:'Cámara réflex analógica Olympus OM-10 en perfecto estado de funcionamiento. Incluye objetivo 50mm.',category:'Electrónica',condition:'Muy bueno',price:120,minPrice:90,images:[],platforms:{wallapop:{status:'active',views:67},vinted:{status:'active',views:29},ebay:{status:'active',views:44},depop:{status:'active',views:15}},selectedPlatforms:['wallapop','vinted','ebay','depop'],status:'active',tags:['olympus','cámara','analógica','vintage'],createdAt:new Date(now-172800000).toISOString()},
  ];
  const notifications=[
    {id:genId(),type:'message',icon:'💬',text:'alguien pregunta por tu chaqueta vaquera en Wallapop',createdAt:new Date(now-300000).toISOString(),read:false},
    {id:genId(),type:'favorite',icon:'❤️',text:'4 personas marcaron tu cámara Olympus como favorita',createdAt:new Date(now-3600000).toISOString(),read:false},
    {id:genId(),type:'error',icon:'⚠️',text:'Error al publicar "Nike Air Max" en eBay: revisa la categoría',createdAt:new Date(now-18000000).toISOString(),read:true},
  ];
  return{products,notifications};
}

Object.assign(window,{StoreProvider,NavProvider,useStore,useNav,genId,timeAgo,fmtPrice,PLATFORMS_CONFIG,CATEGORIES,CONDITIONS,makeDemoData});
