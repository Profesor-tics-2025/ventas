/* ── screens-upload.jsx — Upload wizard with Claude AI ── */
const {useState:sU_us,useRef:sU_ur,useCallback:sU_uc}=React;

async function analyzeWithAI(base64,mime){
  if(!window.claude){return null;}
  try{
    const res=await window.claude.complete({messages:[{role:'user',content:[
      {type:'image',source:{type:'base64',media_type:mime||'image/jpeg',data:base64}},
      {type:'text',text:`Eres experto en venta de segunda mano en España. Analiza esta foto de un producto y responde con JSON válido:
{"titulo":"título atractivo máx 60 chars","descripcion":"descripción 80-100 palabras mencionando estado y características","categoria":"una de: Ropa mujer,Ropa hombre,Calzado,Electrónica,Hogar,Libros,Deportes,Juguetes,Accesorios,Vehículos,Otros","estado":"uno de: Nuevo con etiqueta,Nuevo sin etiqueta,Muy bueno,Bueno,Aceptable","precio_sugerido":número entero euros,"precio_minimo":número entero 70% del sugerido,"tags":["hasta 5 palabras clave"]}
Responde SOLO con el JSON.`}
    ]}]});
    const clean=res.trim().replace(/```json|```/g,'').trim();
    const j=JSON.parse(clean);
    return{title:j.titulo,description:j.descripcion,category:j.categoria,condition:j.estado,price:j.precio_sugerido,minPrice:j.precio_minimo,tags:j.tags||[]};
  }catch(e){console.error('AI error',e);return null;}
}

async function simulatePublish(platforms){
  const res={};
  for(const pid of platforms){
    await new Promise(r=>setTimeout(r,600+Math.random()*800));
    const ok=Math.random()>0.08;
    res[pid]=ok?{status:'active',views:0}:{status:'error',error:'Error de categoría. Revisa los detalles.'};
  }
  return res;
}

const STEPS=['Foto','IA','Detalles','Publicar'];

function UploadScreen(){
  const {dispatch,state}=useStore();
  const {navigate,replace}=useNav();
  const fileRef=sU_ur();
  const [step,setStep]=sU_us(0);
  const [imgSrc,setImgSrc]=sU_us(null);
  const [imgData,setImgData]=sU_us(null); // {base64,mime}
  const [analyzing,setAnalyzing]=sU_us(false);
  const [aiError,setAiError]=sU_us(false);
  const [form,setForm]=sU_us({title:'',description:'',category:CATEGORIES[0],condition:CONDITIONS[2],price:'',minPrice:'',tags:[]});
  const [selPlatforms,setSelPlatforms]=sU_us(state.settings.defaultPlatforms||['wallapop']);
  const [publishing,setPublishing]=sU_us(false);
  const [pubStatus,setPubStatus]=sU_us({}); // {platform:{done,ok,msg}}
  const [done,setDone]=sU_us(false);

  const setF=(k,v)=>setForm(f=>({...f,[k]:v}));

  // Step 0: pick photo
  const onFile=sU_uc(async(e)=>{
    const file=e.target.files?.[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=async(ev)=>{
      const src=ev.target.result;
      setImgSrc(src);
      const base64=src.split(',')[1];
      const mime=file.type||'image/jpeg';
      setImgData({base64,mime});
      setStep(1);
      setAnalyzing(true);setAiError(false);
      const result=await analyzeWithAI(base64,mime);
      if(result){
        setForm(f=>({...f,...result,price:String(result.price||''),minPrice:String(result.minPrice||'')}));
      } else {
        setAiError(true);
      }
      setAnalyzing(false);
    };
    reader.readAsDataURL(file);
  },[]);

  const togglePlatform=(id)=>{
    setSelPlatforms(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);
  };

  const doPublish=async()=>{
    if(!form.title||!form.price||selPlatforms.length===0)return;
    setPublishing(true);
    const initStatus={};
    selPlatforms.forEach(pid=>{initStatus[pid]={done:false,ok:false};});
    setPubStatus(initStatus);
    setStep(3);

    const results=await simulatePublish(selPlatforms);
    const finalStatus={};
    for(const pid of selPlatforms){
      const r=results[pid];
      finalStatus[pid]={done:true,ok:r.status==='active',msg:r.error||'Publicado correctamente'};
      setPubStatus(prev=>({...prev,[pid]:{done:true,ok:r.status==='active',msg:r.error||'Publicado'}}));
      await new Promise(r2=>setTimeout(r2,100));
    }

    const product={
      id:genId(),
      title:form.title,description:form.description,
      category:form.category,condition:form.condition,
      price:Number(form.price)||0,minPrice:Number(form.minPrice)||0,
      images:imgSrc?[imgSrc]:[],
      tags:form.tags,selectedPlatforms:selPlatforms,
      platforms:results,
      status:'active',createdAt:new Date().toISOString(),
    };
    dispatch({type:'ADD_PRODUCT',product});
    dispatch({type:'ADD_NOTIF',n:{id:`n${Date.now()}`,type:'published',icon:'🚀',text:`Publicado "${form.title}" en ${selPlatforms.length} plataformas`,createdAt:new Date().toISOString(),read:false}});
    setPublishing(false);
    setDone(true);
  };

  // STEP 0 — Photo
  if(step===0) return(
    <Screen>
      <TopBar title="Nuevo producto" subtitle="Paso 1 de 4"/>
      <StepDots current={0}/>
      <Card style={{border:'2px dashed #bbb',background:'#fafafa',textAlign:'center',padding:32,cursor:'pointer'}} onClick={()=>fileRef.current?.click()}>
        <div style={{fontSize:64,marginBottom:8}}>📸</div>
        <div style={{fontSize:18,fontWeight:700,fontFamily:"'Caveat',cursive"}}>Toca para fotografiar</div>
        <div style={{fontSize:14,color:C.gray,fontFamily:"'Caveat',cursive",marginTop:4}}>o elige desde la galería</div>
      </Card>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{display:'none'}} onChange={onFile}/>
      <Btn variant="default" onClick={()=>fileRef.current?.click()}><span>📷</span> Abrir cámara</Btn>
      <div style={{textAlign:'center',fontSize:13,color:C.gray,fontFamily:"'Caveat',cursive"}}>
        La IA analizará la foto y completará el formulario automáticamente
      </div>
    </Screen>
  );

  // STEP 1 — AI analyzing
  if(step===1) return(
    <Screen>
      <TopBar title="Analizando con IA" subtitle="Paso 2 de 4"/>
      <StepDots current={1}/>
      {imgSrc&&<img src={imgSrc} style={{width:'100%',maxHeight:200,objectFit:'cover',borderRadius:12,border:`2px solid ${C.border}`}} alt=""/>}
      {analyzing?(
        <Card style={{background:'#fffde7',borderColor:C.yellowDark,textAlign:'center',padding:24}}>
          <Spinner size={32} color={C.yellowDark}/>
          <div style={{fontSize:17,fontWeight:700,fontFamily:"'Caveat',cursive",marginTop:12}}>La IA está analizando tu foto...</div>
          <div style={{fontSize:14,color:C.gray,fontFamily:"'Caveat',cursive",marginTop:4}}>Generando título, descripción y precio sugerido</div>
        </Card>
      ):(
        <>
          {aiError?(
            <Card style={{background:C.orangeBg,borderColor:C.orange,padding:12}}>
              <div style={{fontSize:14,fontFamily:"'Caveat',cursive",color:C.orangeText}}>⚠️ No se pudo analizar la foto. Completa los detalles manualmente.</div>
            </Card>
          ):(
            <Card style={{background:'#fffde7',borderColor:C.yellowDark,padding:12}}>
              <div style={{fontSize:14,fontFamily:"'Caveat',cursive",color:'#7a5c00'}}>✨ IA completó el formulario automáticamente</div>
            </Card>
          )}
          <Btn variant="primary" fullWidth onClick={()=>setStep(2)}>Revisar detalles →</Btn>
        </>
      )}
    </Screen>
  );

  // STEP 2 — Edit details
  if(step===2) return(
    <Screen>
      <TopBar title="Detalles" subtitle="Paso 3 de 4" onBack={()=>setStep(0)}/>
      <StepDots current={2}/>
      {imgSrc&&<img src={imgSrc} style={{width:'100%',maxHeight:160,objectFit:'cover',borderRadius:12,border:`2px solid ${C.border}`}} alt=""/>}
      <Input label="Título" value={form.title} onChange={v=>setF('title',v)} placeholder="¿Qué estás vendiendo?"/>
      <Input label="Descripción" value={form.description} onChange={v=>setF('description',v)} placeholder="Describe el producto..." multiline rows={4}/>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <VSelect label="Categoría" value={form.category} onChange={v=>setF('category',v)} options={CATEGORIES}/>
        <VSelect label="Estado" value={form.condition} onChange={v=>setF('condition',v)} options={CONDITIONS}/>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        <Input label="Precio (€)" value={form.price} onChange={v=>setF('price',v)} type="number" placeholder="0"/>
        <Input label="Precio mínimo (€)" value={form.minPrice} onChange={v=>setF('minPrice',v)} type="number" placeholder="0"/>
      </div>
      <Btn variant="yellow" fullWidth onClick={()=>setStep(3)} disabled={!form.title||!form.price}>
        Siguiente → Publicar
      </Btn>
      <div style={{height:8}}/>
    </Screen>
  );

  // STEP 3 — Publish
  if(step===3&&!done) return(
    <Screen>
      <TopBar title={publishing?'Publicando...':'Publicar en'} subtitle={publishing?'Espera un momento':`Paso 4 de 4`} onBack={()=>!publishing&&setStep(2)}/>
      <StepDots current={3}/>
      <Card style={{padding:'10px 12px'}}>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          {imgSrc?<img src={imgSrc} style={{width:56,height:56,objectFit:'cover',borderRadius:8,border:`2px solid ${C.border}`}} alt=""/>:<div style={{width:56,height:56,background:C.grayLight,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28}}>📦</div>}
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:15,fontWeight:700,fontFamily:"'Caveat',cursive",overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{form.title}</div>
            <div style={{fontSize:16,fontWeight:700,color:C.black,fontFamily:"'Caveat',cursive"}}>{fmtPrice(form.price)}</div>
            <div style={{fontSize:12,color:C.gray,fontFamily:"'Caveat',cursive"}}>{form.condition} · {form.category}</div>
          </div>
        </div>
      </Card>
      {!publishing&&(
        <>
          <div style={{fontSize:14,color:C.gray,fontFamily:"'Caveat',cursive",marginBottom:-4}}>Selecciona las plataformas:</div>
          {Object.values(PLATFORMS_CONFIG).map(p=>{
            const sel=selPlatforms.includes(p.id);
            return(
              <div key={p.id} onClick={()=>togglePlatform(p.id)} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',border:`2px solid ${sel?C.black:C.border}`,borderRadius:12,background:sel?'#fffff0':C.white,cursor:'pointer',transition:'all .15s'}}>
                <MkDot platform={p.id} size={32}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:15,fontWeight:700,fontFamily:"'Caveat',cursive"}}>{p.name}</div>
                </div>
                <div style={{width:24,height:24,borderRadius:'50%',border:`2px solid ${sel?C.black:C.border}`,background:sel?C.black:'transparent',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:14}}>{sel?'✓':''}</div>
              </div>
            );
          })}
          <Btn variant="yellow" size="lg" fullWidth disabled={selPlatforms.length===0} onClick={doPublish}>
            🚀 Publicar en {selPlatforms.length} plataforma{selPlatforms.length!==1?'s':''}
          </Btn>
        </>
      )}
      {publishing&&(
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {selPlatforms.map(pid=>{
            const st=pubStatus[pid];
            const p=PLATFORMS_CONFIG[pid];
            return(
              <Card key={pid} style={{padding:'10px 14px'}}>
                <div style={{display:'flex',alignItems:'center',gap:12}}>
                  <MkDot platform={pid} size={28}/>
                  <div style={{flex:1,fontFamily:"'Caveat',cursive",fontSize:15,fontWeight:700}}>{p.name}</div>
                  {!st?.done?<Spinner size={20}/>:st.ok?<Tag color="green">✓ Publicado</Tag>:<Tag color="orange">⚠ Error</Tag>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <div style={{height:8}}/>
    </Screen>
  );

  // Done!
  if(done) return(
    <Screen>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,textAlign:'center',padding:24}}>
        <div style={{fontSize:72}}>🎉</div>
        <div style={{fontSize:28,fontWeight:700,fontFamily:"'Caveat Brush',cursive"}}>¡Publicado!</div>
        <MkDots active={selPlatforms} size={32}/>
        <div style={{fontSize:16,color:C.gray,fontFamily:"'Caveat',cursive"}}>Tu producto está activo en {selPlatforms.length} plataformas</div>
        {Object.entries(pubStatus).map(([pid,st])=>(
          <div key={pid} style={{display:'flex',alignItems:'center',gap:8,width:'100%',maxWidth:280}}>
            <MkDot platform={pid} size={24}/><span style={{flex:1,fontFamily:"'Caveat',cursive",fontSize:13,textAlign:'left'}}>{PLATFORMS_CONFIG[pid]?.name}</span>
            {st.ok?<Tag color="green">✓</Tag>:<Tag color="orange">Error</Tag>}
          </div>
        ))}
        <Btn variant="primary" fullWidth style={{maxWidth:280}} onClick={()=>replace('inventory')}>Ver inventario →</Btn>
        <Btn variant="default" fullWidth style={{maxWidth:280}} onClick={()=>replace('upload')}>+ Publicar otro</Btn>
      </div>
    </Screen>
  );

  return null;
}

function StepDots({current}){
  return(
    <div style={{display:'flex',alignItems:'center',gap:0,marginBottom:4}}>
      {STEPS.map((s,i)=>[
        <div key={s} style={{width:28,height:28,borderRadius:'50%',border:`2px solid ${C.black}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,fontFamily:"'Caveat',cursive",background:i<current?C.black:i===current?C.yellow:'#fff',color:i<current?'#fff':C.black,flexShrink:0}}>{i<current?'✓':i+1}</div>,
        i<STEPS.length-1&&<div key={s+'l'} style={{flex:1,height:2,background:i<current?C.black:C.border}}/>
      ])}
    </div>
  );
}

Object.assign(window,{UploadScreen});
