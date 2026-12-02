const $=id=>document.getElementById(id);

/* Feature 1: Theme toggle (saved in localStorage) */
if(localStorage.getItem("theme")==="dark")document.body.classList.add("dark");
$("themeBtn").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("theme",document.body.classList.contains("dark")?"dark":"light");
});

/* Feature 2: Live glossary search (home page) */
if($("search")){
  $("search").addEventListener("input",e=>{
    const q=e.target.value.toLowerCase();
    document.querySelectorAll("#glossary li").forEach(li=>{
      li.style.display=li.textContent.toLowerCase().includes(q)?"":"none";
      li.classList.toggle("hit",q!==""&&li.textContent.toLowerCase().includes(q));
    });
  });
}

/* Feature 3: FCFS scheduling calculator (DOM manipulation) */
if($("addProc")){
  let procs=[];
  const render=()=>{
    const tb=document.querySelector("#fcfsTable tbody");
    tb.innerHTML="";
    let time=0,tw=0,tt=0;
    procs.sort((a,b)=>a.at-b.at).forEach((p,i)=>{
      time=Math.max(time,p.at);
      const wait=time-p.at,ta=wait+p.bt;
      time+=p.bt;tw+=wait;tt+=ta;
      const tr=document.createElement("tr");
      [`P${i+1}`,p.at,p.bt,wait,ta].forEach(v=>{
        const td=document.createElement("td");td.textContent=v;tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    $("fcfsAvg").textContent=procs.length?
      `Average waiting time: ${(tw/procs.length).toFixed(2)} | Average turnaround time: ${(tt/procs.length).toFixed(2)}`:"";
  };
  $("addProc").addEventListener("click",()=>{
    const at=parseInt($("arr").value),bt=parseInt($("bur").value);
    if(isNaN(at)||isNaN(bt)||at<0||bt<1){alert("Enter valid arrival (>=0) and burst (>=1) time.");return;}
    procs.push({at,bt});render();
    $("arr").value="";$("bur").value="";
  });
  $("clearProc").addEventListener("click",()=>{procs=[];render();});
}

/* Feature 4: FIFO page replacement simulator */
if($("runFifo")){
  $("runFifo").addEventListener("click",()=>{
    const refs=$("refStr").value.trim().split(/\s+/).filter(Boolean).map(Number);
    const n=parseInt($("frames").value);
    if(!refs.length||refs.some(isNaN)||isNaN(n)||n<1){alert("Enter numbers separated by spaces and a valid frame count.");return;}
    let mem=[],faults=0;
    let html="<table><tr><th>Page</th><th>Frames</th><th>Result</th></tr>";
    refs.forEach(p=>{
      let hit=mem.includes(p);
      if(!hit){faults++;if(mem.length===n)mem.shift();mem.push(p);}
      html+=`<tr><td>${p}</td><td>${mem.join(", ")}</td><td>${hit?"Hit":"Fault"}</td></tr>`;
    });
    $("fifoOut").innerHTML=html+`</table><p><strong>Total page faults: ${faults}</strong></p>`;
  });
}

/* Feature 5: XML loading and well-formed check */
if($("loadXml")){
  const fallback='<?xml version="1.0"?><osconcepts><topic id="1"><name>Process Management</name><description>States and scheduling</description></topic></osconcepts>';
  const show=txt=>{
    const doc=new DOMParser().parseFromString(txt,"application/xml");
    const st=$("xmlStatus"),ul=$("xmlList");
    ul.innerHTML="";
    if(doc.querySelector("parsererror")){st.textContent="XML is NOT well-formed.";st.className="err";return;}
    st.textContent="XML is well-formed.";st.className="ok";
    doc.querySelectorAll("topic").forEach(t=>{
      const li=document.createElement("li");
      li.textContent=t.querySelector("name").textContent+" - "+t.querySelector("description").textContent;
      ul.appendChild(li);
    });
  };
  $("loadXml").addEventListener("click",()=>{
    fetch("xml/os-concepts.xml").then(r=>r.text()).then(show).catch(()=>show(fallback));
  });
}

/* Feature 6: Form validation */
if($("fbForm")){
  $("fbForm").addEventListener("submit",e=>{
    e.preventDefault();
    const set=(k,m)=>{$("e-"+k).textContent=m;return !m;};
    const name=$("name").value.trim(),email=$("email").value.trim(),msg=$("msg").value.trim();
    const results=[
      set("name",/^[A-Za-z ]{3,}$/.test(name)?"":"Name must have 3+ letters only."),
      set("email",/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)?"":"Enter a valid email."),
      set("topic",$("topic").value?"":"Select a topic."),
      set("rate",document.querySelector('input[name=rate]:checked')?"":"Choose a rating."),
      set("msg",msg.length>=10?"":"Message must be at least 10 characters.")
    ];
    $("formOk").textContent=results.every(Boolean)?"Thank you! Your feedback was submitted.":"";
    if(results.every(Boolean))e.target.reset();
  });
}
