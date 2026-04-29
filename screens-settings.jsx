/* ── screens-settings.jsx — Profile + Analytics + Settings ── */
const {useState:sSt_us,useMemo:sSt_um}=React;

function ProfileScreen(){
  const {state,dispatch}=useStore();
  const {navigate}=useNav();
  const {user,products,settings}=state;
  const sold=products.filter(p=>p.status==='sold');
  const earnings=sold.reduce((a,p)=>a+(p.soldPrice||p.price||0),0);
  const connectedCount=Object.values(settings.platforms).filter(p=>p.connected).length;
  const [editName,setEditName]=sSt_us(false);
  const [name,setName]=sSt_us(user?.name||'');

  const saveName=()=>{dispatch({type:'SET_USER',user:{...user,name}});setEditName(false);};
  const logout=()=>{if(window.confirm('¿Cerrar sesión? Se borrarán los datos locales.')){localStorage.clear();window.location.reload();}};

  return(
    <Screen tab="profile">
      {/* Avatar + name */}
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,padding:'16px 0 8px'}}>
        <div style={{width:72,height:72,borderRadius:'50%',background:C.yellow,border:`3px solid ${C.black}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,fontWeight:700,fontFamily:"'Caveat',cursive",boxShadow:`3px 3px 0 ${C.black}`}}>
          {user?.name?.[0]?.toUpperCase()||'?'}
        </div>
        {editName?(
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            <Input value={name} onChange={setName} placeholder="Tu nombre"/>
            <Btn variant="yellow" size="sm" onClick={saveName}>✓</Btn>
          </div>
        ):(
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:22,fontWeight:700,fontFamily:"'Caveat Brush',cursive"}}>{user?.name}</div>
            <span style={{fontSize:13,color:C.gray,cursor:'pointer',fontFamily:"'Caveat',cursive"}} onClick={()=>setEditName(true)}>✏️ Editar nombre</span>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,textAlign:'center'}}>
        {[{n:products.length,l:'Productos'},{n:sold.length,l:'Vendidos'},{n:`${earnings}€`,l:'Ganados'}].map(s=>(
          <Card key={s.l} style={{padding:'8px 4px'}}>
            <div style={{fontSize:20,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{s.n}</div>
            <div style={{fontSize:11,color:C.gray,fontFamily:"'Caveat',cursive"}}>{s.l}</div>
          </Card>
        ))}
      </div>

      {/* Menu */}
      {[
        {icon:'📊',label:'Analytics y ventas',desc:'Ganancias, vistas, rendimiento',onClick:()=>navigate('analytics')},
        {icon:'🏪',label:'Plataformas conectadas',desc:`${connectedCount} de 5 conectadas`,onClick:()=>navigate('settings')},
        {icon:'💡',label:'Optimizar precios',desc:'Sugerencias de IA para tus productos',onClick:()=>navigate('prices')},
      ].map(m=>(
        <Card key={m.label} onClick={m.onClick} style={{padding:'12px 14px'}}>
          <div style={{display:'flex',gap:12,alignItems:'center'}}>
            <span style={{fontSize:26}}>{m.icon}</span>
            <div style={{flex:1}}>
              <div style={{fontSize:15,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{m.label}</div>
              <div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive"}}>{m.desc}</div>
            </div>
            <span style={{color:C.gray,fontSize:18}}>›</span>
          </div>
        </Card>
      ))}

      <div style={{marginTop:'auto',padding:'8px 0'}}>
        <Btn variant="danger" fullWidth onClick={logout}>Cerrar sesión</Btn>
      </div>
      <div style={{height:8}}/>
    </Screen>
  );
}

function SettingsScreen(){
  const {state,dispatch}=useStore();
  const {settings}=state;
  const [connecting,setConnecting]=sSt_us(null); // platform id being connected
  const [username,setUsername]=sSt_us('');
  const [loading,setLoading]=sSt_us(false);

  const connect=async(id)=>{
    if(!username.trim())return;
    setLoading(true);
    await new Promise(r=>setTimeout(r,1200));
    dispatch({type:'CONNECT_PLATFORM',platform:id,username:username.trim()});
    setLoading(false);setConnecting(null);setUsername('');
  };

  const disconnect=(id)=>{
    if(window.confirm(`¿Desconectar ${PLATFORMS_CONFIG[id].name}?`))
      dispatch({type:'DISCONNECT_PLATFORM',platform:id});
  };

  return(
    <Screen>
      <TopBar title="Plataformas" subtitle="Conecta tus cuentas para publicar"/>
      <Card style={{background:'#fffde7',borderColor:C.yellowDark,padding:'10px 14px'}}>
        <div style={{fontSize:13,fontFamily:"'Caveat',cursive",color:'#7a5c00',lineHeight:1.5}}>
          💡 <b>Nota:</b> Wallapop, Vinted y las demás plataformas no tienen API pública para terceros. La conexión simula el flujo real — en producción requiere acuerdos con cada plataforma.
        </div>
      </Card>
      {Object.values(PLATFORMS_CONFIG).map(p=>{
        const pl=settings.platforms[p.id];
        const isConn=pl?.connected;
        const isConnecting=connecting===p.id;
        return(
          <Card key={p.id} style={{padding:'12px 14px'}}>
            <div style={{display:'flex',gap:12,alignItems:'center'}}>
              <MkDot platform={p.id} size={36}/>
              <div style={{flex:1}}>
                <div style={{fontSize:16,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{p.name}</div>
                {isConn&&<div style={{fontSize:12,color:C.greenText,fontFamily:"'Caveat',cursive"}}>✓ @{pl.username}</div>}
                {!isConn&&!isConnecting&&<div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive"}}>No conectado</div>}
              </div>
              {isConn?(
                <Btn variant="default" size="sm" onClick={()=>disconnect(p.id)}>Gestionar</Btn>
              ):(
                <Btn variant="primary" size="sm" onClick={()=>{setConnecting(p.id);setUsername('');}}>Conectar</Btn>
              )}
            </div>
            {isConnecting&&(
              <div style={{marginTop:10,display:'flex',flexDirection:'column',gap:8}}>
                <Input value={username} onChange={setUsername} placeholder={`Usuario de ${p.name}`}/>
                <div style={{display:'flex',gap:8}}>
                  <Btn variant="default" size="sm" fullWidth onClick={()=>setConnecting(null)}>Cancelar</Btn>
                  <Btn variant="yellow" size="sm" fullWidth onClick={()=>connect(p.id)} disabled={!username.trim()||loading}>
                    {loading?<Spinner size={16}/>:'Conectar →'}
                  </Btn>
                </div>
              </div>
            )}
          </Card>
        );
      })}
      <div style={{height:8}}/>
    </Screen>
  );
}

function AnalyticsScreen(){
  const {state}=useStore();
  const {products}=state;
  const sold=products.filter(p=>p.status==='sold');
  const active=products.filter(p=>p.status==='active');
  const earnings=sold.reduce((a,p)=>a+(p.soldPrice||p.price||0),0);
  const totalViews=products.reduce((a,p)=>a+Object.values(p.platforms||{}).reduce((b,pl)=>b+(pl.views||0),0),0);

  // Views by platform
  const byPlatform=sSt_um(()=>{
    const map={};
    products.forEach(p=>Object.entries(p.platforms||{}).forEach(([pid,pl])=>{map[pid]=(map[pid]||0)+(pl.views||0);}));
    return Object.entries(map).sort((a,b)=>b[1]-a[1]);
  },[products]);
  const maxViews=byPlatform[0]?.[1]||1;

  return(
    <Screen>
      <TopBar title="Analytics"/>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
        {[
          {n:`${earnings}€`,l:'Total ganado',icon:'💰',c:C.green},
          {n:sold.length,l:'Vendidos',icon:'✅',c:C.blue},
          {n:totalViews,l:'Vistas totales',icon:'👁',c:C.yellow},
          {n:active.length,l:'Activos',icon:'📦',c:C.gray},
        ].map(s=>(
          <Card key={s.l} style={{textAlign:'center',borderTop:`3px solid ${s.c}`,padding:'10px 8px'}}>
            <div style={{fontSize:18}}>{s.icon}</div>
            <div style={{fontSize:24,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{s.n}</div>
            <div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive"}}>{s.l}</div>
          </Card>
        ))}
      </div>

      {byPlatform.length>0&&(
        <>
          <div style={{fontSize:16,fontWeight:700,fontFamily:"'Caveat',cursive"}}>Vistas por plataforma</div>
          {byPlatform.map(([pid,views])=>(
            <div key={pid}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                <div style={{display:'flex',gap:8,alignItems:'center'}}>
                  <MkDot platform={pid} size={20}/>
                  <span style={{fontSize:13,fontFamily:"'Caveat',cursive"}}>{PLATFORMS_CONFIG[pid]?.name}</span>
                </div>
                <span style={{fontSize:13,color:C.gray,fontFamily:"'Caveat',cursive"}}>{views} vistas</span>
              </div>
              <Progress value={Math.round(views/maxViews*100)}/>
            </div>
          ))}
        </>
      )}

      {sold.length>0&&(
        <>
          <div style={{fontSize:16,fontWeight:700,fontFamily:"'Caveat',cursive",marginTop:4}}>Últimas ventas</div>
          {sold.slice(0,5).map(p=>(
            <Card key={p.id} style={{padding:'10px 12px'}}>
              <div style={{display:'flex',gap:10,alignItems:'center'}}>
                <ProductThumb product={p} size={40}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:700,fontFamily:"'Caveat',cursive",overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.title}</div>
                  <div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive"}}>{timeAgo(p.soldAt||p.createdAt)}</div>
                </div>
                <div style={{fontSize:16,fontWeight:700,color:C.greenText,fontFamily:"'Caveat',cursive"}}>{fmtPrice(p.soldPrice||p.price)}</div>
              </div>
            </Card>
          ))}
        </>
      )}

      {sold.length===0&&active.length===0&&<EmptyState icon="📊" title="Sin datos aún" desc="Publica productos para ver analytics aquí."/>}
      <div style={{height:8}}/>
    </Screen>
  );
}

function PricesScreen(){
  const {state,dispatch}=useStore();
  const {navigate}=useNav();
  const active=state.products.filter(p=>p.status==='active');
  const [applying,setApplying]=sSt_us(null);

  const applyPrice=(product,newPrice)=>{
    setApplying(product.id);
    setTimeout(()=>{
      dispatch({type:'UPDATE_PRODUCT',product:{...product,price:newPrice}});
      setApplying(null);
    },800);
  };

  if(active.length===0) return(
    <Screen><TopBar title="Optimizar precios"/>
      <EmptyState icon="💡" title="Sin productos activos" desc="Publica productos para ver sugerencias de precio."/>
    </Screen>
  );

  return(
    <Screen>
      <TopBar title="Optimizar precios"/>
      <Card style={{background:'#fffde7',borderColor:C.yellowDark,padding:'10px 14px'}}>
        <div style={{fontSize:13,fontFamily:"'Caveat',cursive",color:'#7a5c00'}}>💡 Sugerencias basadas en precio mínimo configurado y tendencias del mercado.</div>
      </Card>
      {active.map(p=>{
        const suggested=p.minPrice?Math.round((p.price+p.minPrice)/2):Math.round(p.price*0.85);
        const diff=Math.round((1-suggested/p.price)*100);
        const needsLower=p.price>(p.minPrice||0)*1.3;
        return(
          <Card key={p.id} style={{padding:'12px 14px'}}>
            <div style={{display:'flex',gap:10,marginBottom:10}}>
              <ProductThumb product={p} size={48}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:700,fontFamily:"'Caveat',cursive",overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.title}</div>
                <div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive"}}>{p.condition}</div>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:8}}>
              <div style={{textAlign:'center',padding:8,background:C.grayLight,borderRadius:8}}>
                <div style={{fontSize:11,color:C.gray,fontFamily:"'Caveat',cursive"}}>Tu precio</div>
                <div style={{fontSize:20,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{fmtPrice(p.price)}</div>
              </div>
              <div style={{textAlign:'center',padding:8,background:'#fffde7',borderRadius:8,border:`1.5px solid ${C.yellowDark}`}}>
                <div style={{fontSize:11,color:'#7a5c00',fontFamily:"'Caveat',cursive"}}>💡 Sugerido</div>
                <div style={{fontSize:20,fontWeight:700,fontFamily:"'Caveat',cursive",color:C.greenText}}>{fmtPrice(suggested)}</div>
              </div>
            </div>
            {needsLower&&<div style={{fontSize:12,color:C.orangeText,fontFamily:"'Caveat',cursive",marginBottom:8}}>⚠ Bajar {diff}% puede aumentar ventas significativamente</div>}
            <div style={{display:'flex',gap:8}}>
              <Btn variant="default" size="sm" fullWidth onClick={()=>navigate('product',{id:p.id})}>Ver detalle</Btn>
              <Btn variant="yellow" size="sm" fullWidth onClick={()=>applyPrice(p,suggested)} disabled={applying===p.id}>
                {applying===p.id?<Spinner size={14}/>:`Aplicar ${fmtPrice(suggested)}`}
              </Btn>
            </div>
          </Card>
        );
      })}
      <div style={{height:8}}/>
    </Screen>
  );
}

Object.assign(window,{ProfileScreen,SettingsScreen,AnalyticsScreen,PricesScreen});
