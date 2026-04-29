/* ── screens-home.jsx — Home + Notifications ── */
const {useState:sH_us,useMemo:sH_um}=React;

function HomeScreen(){
  const {state}=useStore();
  const {navigate}=useNav();
  const {products,notifications,user}=state;
  const active=products.filter(p=>p.status==='active');
  const sold=products.filter(p=>p.status==='sold');
  const earnings=sold.reduce((a,p)=>a+(p.soldPrice||p.price||0),0);
  const unread=notifications.filter(n=>!n.read).length;
  const hasError=products.some(p=>p.platforms&&Object.values(p.platforms).some(pl=>pl.status==='error'));

  return(
    <Screen tab="home">
      {/* Header */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div>
          <div style={{fontSize:14,color:C.gray,fontFamily:"'Caveat',cursive"}}>Hola, {user?.name} 👋</div>
          <div style={{fontSize:26,fontWeight:700,fontFamily:"'Caveat Brush',cursive",color:C.black}}>Mis ventas</div>
        </div>
        <div style={{position:'relative',cursor:'pointer'}} onClick={()=>navigate('notifications')}>
          <div style={{fontSize:30,lineHeight:1}}>🔔</div>
          {unread>0&&<div style={{position:'absolute',top:-2,right:-2,width:16,height:16,borderRadius:'50%',background:C.red,color:'#fff',fontSize:10,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center'}}>{unread}</div>}
        </div>
      </div>

      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
        {[
          {n:active.length,l:'Activos',icon:'📦',c:C.yellow,onClick:()=>navigate('inventory')},
          {n:sold.length,l:'Vendidos',icon:'✅',c:C.green,onClick:()=>navigate('inventory')},
          {n:`${earnings}€`,l:'Ganancias',icon:'💰',c:C.blue,onClick:()=>navigate('analytics')},
          hasError?{n:'⚠',l:'Con error',icon:'⚠️',c:C.red,onClick:()=>navigate('inventory')}:{n:Object.values(PLATFORMS_CONFIG).length,l:'Plataformas',icon:'🏪',c:C.gray,onClick:()=>navigate('profile')},
        ].map((s,i)=>(
          <Card key={i} onClick={s.onClick} style={{textAlign:'center',borderTop:`3px solid ${s.c}`,cursor:'pointer',padding:'10px 8px'}}>
            <div style={{fontSize:18}}>{s.icon}</div>
            <div style={{fontSize:28,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{s.n}</div>
            <div style={{fontSize:13,color:C.gray,fontFamily:"'Caveat',cursive"}}>{s.l}</div>
          </Card>
        ))}
      </div>

      {/* Quick publish */}
      <Btn variant="yellow" size="lg" fullWidth onClick={()=>navigate('upload')}>
        📸 Publicar nuevo producto
      </Btn>

      {/* Recent */}
      {products.length>0&&(
        <>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div style={{fontSize:17,fontWeight:700,fontFamily:"'Caveat',cursive"}}>Recientes</div>
            <span style={{fontSize:13,color:C.gray,cursor:'pointer',fontFamily:"'Caveat',cursive"}} onClick={()=>navigate('inventory')}>Ver todos →</span>
          </div>
          {products.slice(0,3).map(p=>(
            <Card key={p.id} onClick={()=>navigate('product',{id:p.id})} style={{padding:'10px 12px'}}>
              <div style={{display:'flex',gap:10,alignItems:'center'}}>
                <ProductThumb product={p} size={48}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:14,fontWeight:700,fontFamily:"'Caveat',cursive",overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.title}</div>
                  <div style={{fontSize:13,color:C.gray,fontFamily:"'Caveat',cursive"}}>{fmtPrice(p.price)} · {timeAgo(p.createdAt)}</div>
                  <MkDots active={p.selectedPlatforms||[]} size={16}/>
                </div>
                <ProdStatusTag product={p}/>
              </div>
            </Card>
          ))}
        </>
      )}

      {products.length===0&&(
        <EmptyState icon="🛍️" title="¡Empieza a vender!" desc="Sube tu primer producto y publícalo en 5 plataformas con un clic."
          action={<Btn variant="yellow" onClick={()=>navigate('upload')}>📸 Publicar ahora</Btn>}/>
      )}
      <div style={{height:8}}/>
    </Screen>
  );
}

function NotificationsScreen(){
  const {state,dispatch}=useStore();
  const {goBack}=useNav();
  const {notifications}=state;

  const markRead=()=>dispatch({type:'READ_NOTIFS'});

  React.useEffect(()=>{
    const t=setTimeout(markRead,1500);
    return()=>clearTimeout(t);
  },[]);

  return(
    <Screen>
      <TopBar title="Notificaciones"
        right={<span style={{fontSize:13,color:C.gray,cursor:'pointer',fontFamily:"'Caveat',cursive"}} onClick={markRead}>Marcar leídas</span>}/>
      {notifications.length===0?(
        <EmptyState icon="🔔" title="Sin notificaciones" desc="Cuando recibas mensajes, favoritos o errores aparecerán aquí."/>
      ):(
        notifications.map(n=>(
          <Card key={n.id} style={{borderLeft:`3px solid ${n.read?C.border:C.yellow}`,background:n.read?C.white:'#fffef5',padding:'10px 12px'}}>
            <div style={{display:'flex',gap:10,alignItems:'flex-start'}}>
              <span style={{fontSize:24,lineHeight:1.2}}>{n.icon}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontFamily:"'Caveat',cursive",lineHeight:1.4}}>{n.text}</div>
                <div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive",marginTop:2}}>{timeAgo(n.createdAt)}</div>
              </div>
              {!n.read&&<div style={{width:8,height:8,borderRadius:'50%',background:C.yellow,marginTop:6,flexShrink:0}}/>}
            </div>
          </Card>
        ))
      )}
      <div style={{height:8}}/>
    </Screen>
  );
}

Object.assign(window,{HomeScreen,NotificationsScreen});
