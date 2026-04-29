/* ── screens-auth.jsx — Onboarding + Login ── */
const {useState:sA_us}=React;

const SLIDES=[
  {icon:'📸',title:'Sube una foto',desc:'La IA detecta el producto y genera título y descripción automáticamente. En segundos.',color:'#fffde7'},
  {icon:'🏪',title:'Publica en 5 sitios',desc:'Wallapop, Vinted, eBay, Facebook y Depop al mismo tiempo, con un solo clic.',color:'#e8f0ff'},
  {icon:'📦',title:'Gestión automática',desc:'Cuando vendes en un sitio, se elimina de los demás. Sin trabajo doble.',color:'#e6f9ee'},
];

function OnboardingScreen(){
  const {navigate}=useNav();
  const {dispatch}=useStore();
  const [step,setStep]=sA_us(0);
  const s=SLIDES[step];
  const finish=()=>{dispatch({type:'ONBOARDING_DONE'});navigate('login');};
  return(
    <div style={{height:'100%',background:s.color,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'space-between',padding:'48px 32px 40px',transition:'background .4s'}}>
      <div style={{display:'flex',gap:6}}>
        {SLIDES.map((_,i)=><div key={i} style={{height:8,borderRadius:4,background:i===step?C.black:'#ccc',width:i===step?28:8,transition:'all .3s'}}/>)}
      </div>
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:20,textAlign:'center',flex:1,justifyContent:'center'}}>
        <div style={{fontSize:88,lineHeight:1}}>{s.icon}</div>
        <div style={{fontSize:28,fontWeight:700,fontFamily:"'Caveat Brush',cursive",color:C.black}}>{s.title}</div>
        <div style={{fontSize:18,color:'#555',fontFamily:"'Caveat',cursive",lineHeight:1.5,maxWidth:280}}>{s.desc}</div>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:12,width:'100%'}}>
        <Btn variant="primary" size="lg" fullWidth onClick={()=>step<SLIDES.length-1?setStep(step+1):finish()}>
          {step<SLIDES.length-1?'Siguiente →':'¡Empezar gratis!'}
        </Btn>
        <Btn variant="ghost" size="sm" fullWidth onClick={finish}>Saltar</Btn>
      </div>
    </div>
  );
}

function LoginScreen(){
  const {navigate,replace}=useNav();
  const {dispatch}=useStore();
  const [name,setName]=sA_us('');
  const [loading,setLoading]=sA_us(false);

  const doLogin=async()=>{
    if(!name.trim())return;
    setLoading(true);
    await new Promise(r=>setTimeout(r,600));
    dispatch({type:'SET_USER',user:{name:name.trim(),avatar:name.trim()[0].toUpperCase(),createdAt:new Date().toISOString()}});
    const demo=makeDemoData();
    dispatch({type:'SEED',products:demo.products,notifications:demo.notifications});
    setLoading(false);
    replace('home');
  };

  return(
    <div style={{height:'100%',background:C.bg,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:32,gap:24}}>
      <div style={{textAlign:'center'}}>
        <div style={{fontFamily:"'Caveat Brush',cursive",fontSize:48,color:C.black}}>👋 ¡Hola!</div>
        <div style={{fontSize:18,color:C.gray,fontFamily:"'Caveat',cursive",marginTop:4}}>¿Cómo te llamas?</div>
      </div>
      <div style={{width:'100%',maxWidth:320}}>
        <Input value={name} onChange={setName} placeholder="Tu nombre" style={{fontSize:20,textAlign:'center'}}/>
      </div>
      <Btn variant="yellow" size="lg" fullWidth onClick={doLogin} disabled={!name.trim()||loading} style={{maxWidth:320}}>
        {loading?<Spinner size={20}/>:'Entrar →'}
      </Btn>
      <div style={{fontSize:13,color:C.gray,fontFamily:"'Caveat',cursive",textAlign:'center',lineHeight:1.5}}>
        Añadiremos algunos productos de ejemplo<br/>para que puedas explorar la app.
      </div>
    </div>
  );
}

Object.assign(window,{OnboardingScreen,LoginScreen});
