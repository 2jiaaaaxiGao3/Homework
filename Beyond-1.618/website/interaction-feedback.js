(() => {
  "use strict";
  const panel=document.createElement("div");
  panel.id="interactionFeedback";panel.className="interaction-feedback";panel.setAttribute("role","status");panel.setAttribute("aria-live","polite");panel.innerHTML='<i aria-hidden="true"></i><span>Interactive controls ready</span>';
  const style=document.createElement("style");style.textContent=`
    .interaction-feedback{position:fixed;z-index:120;right:18px;bottom:18px;max-width:min(360px,calc(100vw - 36px));display:flex;align-items:center;gap:9px;padding:10px 13px;border:1px solid rgba(18,18,18,.34);background:rgba(255,255,255,.94);color:#202327;font:500 12px/1.35 Inter,Arial,sans-serif;letter-spacing:.025em;box-shadow:0 14px 38px rgba(20,26,30,.13);backdrop-filter:blur(14px);opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .2s ease,transform .2s ease}.interaction-feedback.show{opacity:1;transform:none}.interaction-feedback i{width:7px;height:7px;flex:0 0 7px;border-radius:50%;background:#d84b9b;box-shadow:0 0 0 4px rgba(216,75,155,.1)}.interaction-feedback.success i{background:#00aeba;box-shadow:0 0 0 4px rgba(0,174,186,.11)}.control-feedback-flash{outline:1px solid #d84b9b!important;outline-offset:2px!important}@media(max-width:760px){.interaction-feedback{right:10px;bottom:76px;max-width:calc(100vw - 20px)}}@media(prefers-reduced-motion:reduce){.interaction-feedback{transition:none}}
  `;document.head.appendChild(style);document.body.appendChild(panel);
  let timer=0,frame=0;
  function announce(message,type="success"){
    clearTimeout(timer);panel.className=`interaction-feedback ${type} show`;panel.querySelector("span").textContent=message;document.body.dataset.lastFeedback=message;timer=setTimeout(()=>panel.classList.remove("show"),2400);
  }
  function clean(value){return String(value||"").replace(/\s+/g," ").trim().replace(/^(\d{2}\s*)+/g,"").slice(0,88);}
  function labelFor(control){
    const explicit=control.dataset.feedback||control.getAttribute("aria-label");if(explicit)return clean(explicit);
    const external=control.id&&document.querySelector(`label[for="${CSS.escape(control.id)}"]`);if(external){const text=clean(external.textContent);if(text)return text;}
    const label=control.closest("label");if(label){const clone=label.cloneNode(true);clone.querySelectorAll("input,select,button,output").forEach(node=>node.remove());const text=clean(clone.textContent);if(text)return text;}
    return clean(control.textContent||control.name||control.id||control.type||"Control");
  }
  function flash(control){if(!control?.classList)return;control.classList.add("control-feedback-flash");setTimeout(()=>control.classList.remove("control-feedback-flash"),360);}
  function buttonFeedback(button){
    if(button.disabled)return;const label=labelFor(button);let message=`${label||"Control"} updated`;
    if(button.matches("[data-flow-stage]"))message=`Opened workflow stage ${Number(button.dataset.flowStage)+1}`;
    else if(button.matches("[data-evidence-stage]"))message=`Opened process evidence: ${label}`;
    else if(button.matches("[data-outcome-target]"))message=`Opened final outcome: ${label}`;
    else if(button.matches("[data-corpus-jump]"))message="Artwork corpus records ready to browse";
    else if(button.matches("[data-view]"))message=`View changed to ${label}`;
    else if(button.matches("[data-layer]"))message=`${label}: ${button.classList.contains("active")?"visible":"hidden"}`;
    else if(button.matches("[data-mix-mode]"))message=`Composition mode: ${label}`;
    else if(button.matches("[data-scheme]"))message=`Architecture scheme selected: ${label}`;
    else if(button.matches("[data-prototype]"))message=`Component prototype: ${label}`;
    else if(button.matches("[data-ensemble-layout]"))message=`Ensemble layout: ${label}`;
    else if(button.matches("[data-ensemble-count]"))message=`Building ensemble: ${button.dataset.ensembleCount} architectures`;
    else if(button.matches("[data-collective-layout]"))message=`Spatial arrangement: ${label}`;
    else if(button.matches("[data-walk-key]"))message=`Movement input: ${button.dataset.walkKey.toUpperCase()}`;
    else if(button.matches(".choose-music"))message="Music selected; architectural assembly recalculated";
    else if(button.matches(".play-button"))message=button.classList.contains("playing")?"Audio preview playing":"Audio preview requested";
    else if(button.id==="stopAudio")message="Audio preview stopped";
    else if(button.id==="findTwinButton")message="Closest composition found and DNA recalculated";
    else if(button.id==="regenerateButton")message="New component variant generated";
    else if(button.id==="assembleButton")message="Eight component families assembled into 3D";
    else if(["collectiveReset","resetViewButton","walkthroughReset"].includes(button.id))message="View reset to its starting position";
    else if(["exportSvgButton","exportObjButton"].includes(button.id))message="Export prepared; check browser downloads";
    else if(button.id==="clearSelection")message="Sculpture selection cleared";
    else if(button.id==="loadMore")message="More sculpture records loaded";
    else if(button.id==="collectiveIsolate")message="Selected architecture opened in isolated 3D view";
    else if(button.id==="collectiveEnter")message="Entering the selected architecture";
    else if(button.id==="sonicPlay")message="Playing the architecture-generated φ score";
    else if(button.id==="sonicStop")message="Sonic field paused";
    else if(button.id==="sonicStep")message="Selected building voice generated";
    flash(button);announce(message);
  }
  document.addEventListener("click",event=>{const button=event.target.closest("button");if(button)setTimeout(()=>buttonFeedback(button),0);});
  document.addEventListener("input",event=>{const control=event.target;if(!control.matches("input[type=range],input[type=search]"))return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const output=control.closest("label")?.querySelector("output"),value=output?.textContent||control.value;announce(`${labelFor(control)}: ${clean(value)||"updated"}`);});});
  document.addEventListener("change",event=>{const control=event.target;if(control.matches("select")){const option=control.selectedOptions?.[0];announce(`${labelFor(control)}: ${clean(option?.textContent||control.value)}`);flash(control);}else if(control.matches('input[type="file"]'))announce(control.files?.length?`File selected: ${control.files[0].name}`:"File selection cleared");});
  ["threeCanvas","realThreeCanvas","collectiveCanvas","walkthroughCanvas"].forEach(id=>{const canvas=document.getElementById(id);if(!canvas)return;canvas.addEventListener("pointerup",()=>announce(id==="walkthroughCanvas"?"First-person view direction updated":"3D viewpoint updated"));canvas.addEventListener("wheel",()=>announce(id==="walkthroughCanvas"?"First-person position updated":"3D zoom updated"),{passive:true});});
  window.UIFeedback={announce};
})();
