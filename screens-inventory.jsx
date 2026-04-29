/* ── screens-inventory.jsx — Inventory + Detail + Edit + Prices ── */
const {useState:sI_us,useMemo:sI_um}=React;

function InventoryScreen(){
  const {state}=useStore();
  const {navigate}=useNav();
  const {products}=state;
  const [filter,setFilter]=sI_us('all');
  const [search,setSearch]=sI_us('');
  const [grid,setGrid]=sI_us(false);

  const filtered=sI_um(()=>{
    let list=products;
    if(filter==='active') list=list.filter(p=>p.status==='active');
    else if(filter==='sold') list=list.filter(p=>p.status==='sold');
    else if(filter==='error') list=list.filter(p=>p.platforms&&Object.values(p.platforms).some(pl=>pl.status==='error'));
    if(search) list=list.filter(p=>p.title?.toLowerCase().includes(search.toLowerCase()));
    return list;
  },[products,filter,search]);

  const counts={all:products.length,active:products.filter(p=>p.status==='active').length,sold:products.filter(p=>p.status==='sold').length,error:products.filter(p=>p.platforms&&Object.values(p.platforms).some(pl=>pl.status==='error')).length};

  return(
    <Screen tab="inventory">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{fontSize:24,fontWeight:700,fontFamily:"'Caveat Brush',cursive"}}>Inventario</div>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <span style={{fontSize:20,cursor:'pointer'}} onClick={()=>setGrid(g=>!g)}>{grid?'☰':'⊞'}</span>
          <Btn variant="primary" size="sm" onClick={()=>navigate('upload')}>+ Nuevo</Btn>
        </div>
      </div>
      <Input value={search} onChange={setSearch} placeholder="🔍 Buscar producto..."/>
      <div style={{display:'flex',gap:6,overflowX:'auto',paddingBottom:2}}>
        {[['all','Todos'],['active','Activos'],['sold','Vendidos'],['error','Con error']].map(([k,l])=>(
          <Chip key={k} active={filter===k} onClick={()=>setFilter(k)}>{l} ({counts[k]})</Chip>
        ))}
      </div>
      {filtered.length===0?(
        <EmptyState icon="📦" title="Sin productos" desc={search?`Sin resultados para "${search}"`:"Publica tu primer producto."}
          action={<Btn variant="yellow" onClick={()=>navigate('upload')}>+ Publicar</Btn>}/>
      ):grid?(
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
          {filtered.map(p=>(
            <Card key={p.id} onClick={()=>navigate('product',{id:p.id})} noPad style={{overflow:'hidden'}}>
              <div style={{height:80,background:C.grayLight,display:'flex',alignItems:'center',justifyContent:'center',position:'relative'}}>
                {p.images?.[0]?<img src={p.images[0]} style={{width:'100%',height:'100%',objectFit:'cover'}} alt=""/>:<div style={{fontSize:36}}>{{'Ropa mujer':'🧥','Ropa hombre':'👔','Calzado':'👟','Electrónica':'📱','Hogar':'🏠','Libros':'📚','Deportes':'⚽','Juguetes':'🧸','Accesorios':'💍','Vehículos':'🚗'}[p.category]||'📦'}</div>}
                <div style={{position:'absolute',top:4,right:4}}><ProdStatusTag product={p}/></div>
              </div>
              <div style={{padding:'8px 8px 10px'}}>
                <div style={{fontSize:12,fontWeight:700,fontFamily:"'Caveat',cursive",overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.title}</div>
                <div style={{fontSize:14,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{fmtPrice(p.price)}</div>
                <MkDots active={p.selectedPlatforms||[]} size={14}/>
              </div>
            </Card>
          ))}
        </div>
      ):(
        filtered.map(p=>{
          const totalViews=p.platforms?Object.values(p.platforms).reduce((a,pl)=>a+(pl.views||0),0):0;
          return(
            <Card key={p.id} onClick={()=>navigate('product',{id:p.id})} style={{padding:'10px 12px'}}>
              <div style={{display:'flex',gap:10,alignItems:'center'}}>
                <ProductThumb product={p} size={52}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:14,fontWeight:700,fontFamily:"'Caveat',cursive",overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.title}</div>
                  <div style={{fontSize:13,color:C.gray,fontFamily:"'Caveat',cursive"}}>{fmtPrice(p.price)}{totalViews>0?` · ${totalViews} vistas`:''}</div>
                  <MkDots active={p.selectedPlatforms||[]} size={16}/>
                </div>
                <ProdStatusTag product={p}/>
              </div>
            </Card>
          );
        })
      )}
      <div style={{height:8}}/>
    </Screen>
  );
}

function ProductDetailScreen({params={}}){
  const {state,dispatch}=useStore();
  const {navigate,goBack}=useNav();
  const product=state.products.find(p=>p.id===params.id);
  const [selling,setSelling]=sI_us(false);
  const [soldPrice,setSoldPrice]=sI_us('');
  const [soldDone,setSoldDone]=sI_us(false);

  if(!product) return <Screen><TopBar title="Producto"/><EmptyState icon="😕" title="Producto no encontrado"/></Screen>;

  const platforms=product.platforms||{};
  const totalViews=Object.values(platforms).reduce((a,p)=>a+(p.views||0),0);
  const activePlatforms=Object.entries(platforms).filter(([,p])=>p.status==='active');

  const markSold=()=>{
    dispatch({type:'MARK_SOLD',id:product.id,price:Number(soldPrice)||product.price});
    setSoldDone(true);setSelling(false);
  };

  if(soldDone) return(
    <Screen>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,textAlign:'center',padding:24}}>
        <div style={{fontSize:64}}>🎉</div>
        <div style={{fontSize:26,fontWeight:700,fontFamily:"'Caveat Brush',cursive"}}>¡Vendido!</div>
        <div style={{fontSize:16,color:C.gray,fontFamily:"'Caveat',cursive"}}>Eliminado de todas las plataformas automáticamente</div>
        <Btn variant="primary" onClick={goBack}>← Volver al inventario</Btn>
      </div>
    </Screen>
  );

  return(
    <Screen>
      <TopBar title={product.title} right={<Btn variant="ghost" size="sm" onClick={()=>navigate('edit-product',{id:product.id})}>✏️ Editar</Btn>}/>
      <div style={{display:'flex',gap:12,alignItems:'flex-start'}}>
        <ProductThumb product={product} size={80}/>
        <div style={{flex:1}}>
          <div style={{fontSize:26,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{fmtPrice(product.price)}</div>
          <ProdStatusTag product={product}/>
          <div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive",marginTop:4}}>{product.condition} · {product.category}</div>
        </div>
      </div>
      {totalViews>0&&(
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,textAlign:'center'}}>
          {[{n:totalViews,l:'Vistas'},{n:activePlatforms.length,l:'Plataformas'},{n:product.minPrice?`${product.minPrice}€`:'—',l:'Precio mín.'}].map(s=>(
            <Card key={s.l} style={{padding:'8px 4px'}}>
              <div style={{fontSize:20,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{s.n}</div>
              <div style={{fontSize:11,color:C.gray,fontFamily:"'Caveat',cursive"}}>{s.l}</div>
            </Card>
          ))}
        </div>
      )}
      <div style={{fontSize:14,fontWeight:700,fontFamily:"'Caveat',cursive"}}>Estado por plataforma</div>
      {Object.entries(platforms).map(([pid,pl])=>(
        <div key={pid} style={{display:'flex',alignItems:'center',gap:10,padding:'8px 0',borderBottom:`1px dashed ${C.border}`}}>
          <MkDot platform={pid} size={26} dim={pl.status!=='active'}/>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{PLATFORMS_CONFIG[pid]?.name}</div>
            {pl.views>0&&<div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive"}}>{pl.views} vistas</div>}
            {pl.error&&<div style={{fontSize:12,color:C.orangeText,fontFamily:"'Caveat',cursive"}}>⚠ {pl.error}</div>}
          </div>
          {pl.status==='active'?<Tag color="green">✓ Activo</Tag>:pl.status==='error'?<Tag color="orange">⚠ Error</Tag>:<Tag color="gray">No publicado</Tag>}
        </div>
      ))}
      {product.status==='active'&&(
        selling?(
          <Card style={{background:'#fffde7',borderColor:C.yellowDark,padding:14}}>
            <div style={{fontSize:15,fontWeight:700,fontFamily:"'Caveat',cursive",marginBottom:8}}>¿A qué precio lo has vendido?</div>
            <Input value={soldPrice} onChange={setSoldPrice} type="number" placeholder={String(product.price)} right="€"/>
            <div style={{display:'flex',gap:8,marginTop:10}}>
              <Btn variant="default" size="sm" fullWidth onClick={()=>setSelling(false)}>Cancelar</Btn>
              <Btn variant="primary" size="sm" fullWidth onClick={markSold}>✅ Confirmar venta</Btn>
            </div>
          </Card>
        ):(
          <Btn variant="yellow" fullWidth onClick={()=>setSelling(true)}>✅ Marcar como vendido</Btn>
        )
      )}
      <div style={{height:8}}/>
    </Screen>
  );
}

function EditProductScreen({params={}}){
  const {state,dispatch}=useStore();
  const {goBack}=useNav();
  const orig=state.products.find(p=>p.id===params.id);
  const [form,setForm]=sI_us(orig?{...orig}:{});
  const [saved,setSaved]=sI_us(false);
  const setF=(k,v)=>setForm(f=>({...f,[k]:v}));

  if(!orig) return <Screen><TopBar title="Editar"/><EmptyState icon="😕" title="No encontrado"/></Screen>;

  const save=()=>{
    dispatch({type:'UPDATE_PRODUCT',product:form});
    setSaved(true);setTimeout(goBack,800);
  };

  return(
    <Screen>
      <TopBar title="Editar producto" right={<Btn variant="yellow" size="sm" onClick={save} disabled={saved}>{saved?'✓ Guardado':'Guardar'}</Btn>}/>
      {form.images?.[0]&&<img src={form.images[0]} style={{width:'100%',maxHeight:160,objectFit:'cover',borderRadius:12,border:`2px solid ${C.border}`}} alt=""/>}
      <Input label="Título" value={form.title||''} onChange={v=>setF('title',v)}/>
      <Input label="Descripción" value={form.description||''} onChange={v=>setF('description',v)} multiline rows={4}/>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <VSelect label="Categoría" value={form.category||CATEGORIES[0]} onChange={v=>setF('category',v)} options={CATEGORIES}/>
        <VSelect label="Estado" value={form.condition||CONDITIONS[2]} onChange={v=>setF('condition',v)} options={CONDITIONS}/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <Input label="Precio (€)" value={String(form.price||'')} onChange={v=>setF('price',Number(v))} type="number"/>
        <Input label="Precio mínimo (€)" value={String(form.minPrice||'')} onChange={v=>setF('minPrice',Number(v))} type="number"/>
      </div>
      <div style={{height:8}}/>
    </Screen>
  );
}

Object.assign(window,{InventoryScreen,ProductDetailScreen,EditProductScreen});
