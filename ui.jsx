/* ── ui.jsx — Shared UI components ── */
const {useState:uS,useEffect:uE,useRef:uR}=React;

const C={
  bg:'#f5f2ec',white:'#fff',black:'#222',
  yellow:'#f4c842',yellowDark:'#d4a800',
  gray:'#888',grayLight:'#f0f0f0',border:'#ddd',
  green:'#5bc97a',greenBg:'#e6f9ee',greenText:'#2a7a45',greenBorder:'#5bc97a',
  orange:'#f4a742',orangeBg:'#fff3e0',orangeText:'#a05000',
  red:'#e05252',redBg:'#ffeaea',redText:'#a02020',
  blue:'#5a82e8',blueBg:'#e8f0ff',blueText:'#2040a0',
};

function Btn({children,variant='default',size='md',onClick,disabled,style={},fullWidth}){
  const [pressed,setPressed]=uS(false);
  const sizes={sm:{padding:'5px 12px',fontSize:14},md:{padding:'10px 16px',fontSize:16},lg:{padding:'14px 20px',fontSize:18}};
  const variants={
    default:{background:C.white,color:C.black,border:`2px solid ${C.black}`,boxShadow:`2px 2px 0 ${C.black}`},
    primary:{background:C.black,color:C.white,border:`2px solid ${C.black}`,boxShadow:`2px 2px 0 #555`},
    yellow:{background:C.yellow,color:C.black,border:`2px solid ${C.yellowDark}`,boxShadow:`2px 2px 0 ${C.yellowDark}`},
    ghost:{background:'transparent',color:C.gray,border:'none',boxShadow:'none'},
    danger:{background:C.redBg,color:C.redText,border:`2px solid ${C.red}`,boxShadow:`2px 2px 0 ${C.red}`},
  };
  return(
    <button onClick={disabled?undefined:onClick} disabled={disabled}
      onPointerDown={()=>setPressed(true)} onPointerUp={()=>setPressed(false)} onPointerLeave={()=>setPressed(false)}
      style={{borderRadius:10,fontFamily:"'Caveat',cursive",cursor:disabled?'default':'pointer',
        display:'flex',alignItems:'center',justifyContent:'center',gap:6,userSelect:'none',
        opacity:disabled?.5:1,width:fullWidth?'100%':undefined,
        transition:'transform .08s,box-shadow .08s',
        transform:pressed?'translate(1px,1px)':'none',
        ...sizes[size],...variants[variant],
        ...(pressed?{boxShadow:'0 0 0 transparent'}:{}),
        ...style}}>
      {children}
    </button>
  );
}

function Card({children,style={},onClick,accent,noPad}){
  const [hov,setHov]=uS(false);
  return(
    <div onClick={onClick} onPointerEnter={()=>onClick&&setHov(true)} onPointerLeave={()=>setHov(false)}
      style={{border:`2px solid ${accent||C.black}`,borderRadius:12,padding:noPad?0:12,
        background:C.white,boxShadow:hov&&onClick?'3px 3px 0 #aaa':'2px 2px 0 #ccc',
        cursor:onClick?'pointer':'default',transition:'box-shadow .1s',flexShrink:0,...style}}>
      {children}
    </div>
  );
}

function Tag({children,color='green'}){
  const map={green:{bg:C.greenBg,b:C.greenBorder,t:C.greenText},orange:{bg:C.orangeBg,b:C.orange,t:C.orangeText},red:{bg:C.redBg,b:C.red,t:C.redText},blue:{bg:C.blueBg,b:C.blue,t:C.blueText},gray:{bg:C.grayLight,b:C.border,t:C.gray},yellow:{bg:'#fffde7',b:C.yellowDark,t:'#7a5c00'}};
  const c=map[color]||map.gray;
  return <span style={{display:'inline-flex',alignItems:'center',padding:'2px 8px',borderRadius:6,border:`1.5px solid ${c.b}`,background:c.bg,color:c.t,fontSize:12,fontFamily:"'Caveat',cursive",whiteSpace:'nowrap'}}>{children}</span>;
}

function Chip({children,active,onClick}){
  return <span onClick={onClick} style={{display:'inline-block',border:`1.5px solid ${active?C.black:C.border}`,borderRadius:20,padding:'3px 12px',fontSize:13,background:active?C.black:C.grayLight,color:active?C.white:C.gray,fontFamily:"'Caveat',cursive",cursor:'pointer',userSelect:'none',whiteSpace:'nowrap'}}>{children}</span>;
}

function MkDot({platform,size=22,dim}){
  const p=PLATFORMS_CONFIG[platform];if(!p)return null;
  return <span style={{width:size,height:size,borderRadius:'50%',background:p.color,color:'#fff',display:'inline-flex',alignItems:'center',justifyContent:'center',fontSize:size*.42,fontWeight:700,fontFamily:"'Caveat',cursive",flexShrink:0,opacity:dim?.3:1}}>{p.initial}</span>;
}

function MkDots({active=[],size=20}){
  return <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>{Object.keys(PLATFORMS_CONFIG).map(id=><MkDot key={id} platform={id} size={size} dim={!active.includes(id)}/>)}</div>;
}

function TopBar({title,onBack,right,subtitle}){
  const {goBack,canGoBack}=useNav();
  return(
    <div style={{display:'flex',alignItems:'center',gap:8,paddingBottom:10,borderBottom:`2px solid ${C.black}`,marginBottom:6,minHeight:44,flexShrink:0}}>
      {(onBack||canGoBack)&&<button onClick={onBack||goBack} style={{background:'none',border:'none',fontSize:24,cursor:'pointer',padding:'0 4px',color:C.black,lineHeight:1,display:'flex',alignItems:'center'}}>←</button>}
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:21,fontWeight:700,color:C.black,fontFamily:"'Caveat',cursive",overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{title}</div>
        {subtitle&&<div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive"}}>{subtitle}</div>}
      </div>
      {right&&<div style={{flexShrink:0}}>{right}</div>}
    </div>
  );
}

function BottomNav({active}){
  const {navigate}=useNav();
  const tabs=[{id:'home',icon:'🏠',label:'Inicio'},{id:'upload',icon:'➕',label:'Publicar'},{id:'inventory',icon:'📦',label:'Inventario'},{id:'profile',icon:'👤',label:'Perfil'}];
  return(
    <div style={{display:'flex',justifyContent:'space-around',alignItems:'center',borderTop:`2px solid ${C.black}`,padding:'8px 0 env(safe-area-inset-bottom,8px)',background:C.white,flexShrink:0}}>
      {tabs.map(t=>{
        const isA=active===t.id;
        return <div key={t.id} onClick={()=>navigate(t.id)} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:1,cursor:'pointer',padding:'2px 12px',color:isA?C.black:C.gray,fontFamily:"'Caveat',cursive"}}>
          <span style={{fontSize:24,lineHeight:1}}>{t.icon}</span>
          <span style={{fontSize:11,fontWeight:isA?700:400}}>{t.label}</span>
        </div>;
      })}
    </div>
  );
}

function Spinner({size=24,color='#222'}){
  return <div style={{width:size,height:size,border:`${Math.max(2,size/8)}px solid #eee`,borderTopColor:color,borderRadius:'50%',animation:'vmSpin .6s linear infinite',flexShrink:0}}/>;
}

function Progress({value=0,color=C.yellow}){
  return <div style={{height:8,background:C.grayLight,borderRadius:4,border:`1.5px solid ${C.border}`,overflow:'hidden'}}><div style={{height:'100%',width:`${Math.min(100,Math.max(0,value))}%`,background:color,borderRadius:4,transition:'width .3s'}}/></div>;
}

function Input({label,value,onChange,placeholder,type='text',multiline,rows=3,right}){
  const base={width:'100%',border:`2px solid ${C.black}`,borderRadius:8,padding:'8px 12px',fontSize:15,fontFamily:"'Caveat',cursive",background:C.white,color:C.black,outline:'none',boxSizing:'border-box',resize:'none'};
  return(
    <div style={{display:'flex',flexDirection:'column',gap:4}}>
      {label&&<label style={{fontSize:13,color:C.gray,fontFamily:"'Caveat',cursive"}}>{label}</label>}
      <div style={{position:'relative'}}>
        {multiline?<textarea style={base} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows}/>:<input style={{...base,paddingRight:right?40:12}} type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/>}
        {right&&<span style={{position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',color:C.gray,fontSize:14}}>{right}</span>}
      </div>
    </div>
  );
}

function VSelect({label,value,onChange,options}){
  return(
    <div style={{display:'flex',flexDirection:'column',gap:4}}>
      {label&&<label style={{fontSize:13,color:C.gray,fontFamily:"'Caveat',cursive"}}>{label}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)} style={{border:`2px solid ${C.black}`,borderRadius:8,padding:'8px 12px',fontSize:15,fontFamily:"'Caveat',cursive",background:C.white,color:C.black,outline:'none',width:'100%'}}>
        {options.map(o=><option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
      </select>
    </div>
  );
}

function EmptyState({icon='📭',title,desc,action}){
  return(
    <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12,padding:32,textAlign:'center'}}>
      <div style={{fontSize:60}}>{icon}</div>
      <div style={{fontSize:20,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{title}</div>
      {desc&&<div style={{fontSize:14,color:C.gray,fontFamily:"'Caveat',cursive",lineHeight:1.5,maxWidth:280}}>{desc}</div>}
      {action}
    </div>
  );
}

function Toast({msg,onHide}){
  uE(()=>{const t=setTimeout(onHide,2800);return()=>clearTimeout(t);},[]);
  return <div style={{position:'fixed',bottom:90,left:'50%',transform:'translateX(-50%)',background:C.black,color:C.white,padding:'10px 20px',borderRadius:12,fontSize:14,fontFamily:"'Caveat',cursive",zIndex:9999,boxShadow:'0 4px 16px rgba(0,0,0,.3)',whiteSpace:'nowrap',animation:'vmFadeUp .2s ease'}}>{msg}</div>;
}

function ProductThumb({product,size=56}){
  if(product?.images?.[0])return <img src={product.images[0]} style={{width:size,height:size,objectFit:'cover',borderRadius:8,border:`2px solid ${C.border}`,flexShrink:0}} alt=""/>;
  const em={'Ropa mujer':'🧥','Ropa hombre':'👔','Calzado':'👟','Electrónica':'📱','Hogar':'🏠','Libros':'📚','Deportes':'⚽','Juguetes':'🧸','Accesorios':'💍','Vehículos':'🚗'};
  return <div style={{width:size,height:size,borderRadius:8,border:`2px solid ${C.border}`,background:C.grayLight,display:'flex',alignItems:'center',justifyContent:'center',fontSize:size*.5,flexShrink:0}}>{em[product?.category]||'📦'}</div>;
}

function ProdStatusTag({product}){
  const hasErr=product?.platforms&&Object.values(product.platforms).some(p=>p.status==='error');
  if(product?.status==='sold')return <Tag color="blue">✓ Vendido</Tag>;
  if(product?.status==='draft')return <Tag color="gray">Borrador</Tag>;
  if(hasErr)return <Tag color="orange">⚠ Error</Tag>;
  return <Tag color="green">✓ Activo</Tag>;
}

function Screen({children,tab,noPad}){
  return(
    <div style={{display:'flex',flexDirection:'column',height:'100%',background:C.bg,overflow:'hidden'}}>
      <div style={{flex:1,overflowY:'auto',padding:noPad?0:'16px 16px 0',display:'flex',flexDirection:'column',gap:12,WebkitOverflowScrolling:'touch'}}>
        {children}
      </div>
      {tab&&<BottomNav active={tab}/>}
    </div>
  );
}

// Inject global styles once
(function(){
  const s=document.createElement('style');
  s.textContent=`
    @keyframes vmSpin{to{transform:rotate(360deg)}}
    @keyframes vmFadeUp{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
    @keyframes vmSlideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
    *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
    body{margin:0;padding:0;background:#1a1a1a;font-family:'Caveat',cursive;overflow:hidden}
    button{cursor:pointer;font-family:'Caveat',cursive}
    input,textarea,select{font-family:'Caveat',cursive}
    ::-webkit-scrollbar{width:0;height:0}
  `;
  document.head.appendChild(s);
})();

Object.assign(window,{Btn,Card,Tag,Chip,MkDot,MkDots,TopBar,BottomNav,Spinner,Progress,Input,VSelect,EmptyState,Toast,ProductThumb,ProdStatusTag,Screen,C});
