const KEY="daymark-tasks-v1";
const $=id=>document.getElementById(id);
let tasks=readTasks(),editing=null;
function readTasks(){try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(x)?x.filter(t=>t&&typeof t.id==="string"&&typeof t.title==="string"):[]}catch{return[]}}
function persist(){localStorage.setItem(KEY,JSON.stringify(tasks))}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function dateLabel(d){if(!d)return"No due date";const date=new Date(d+"T12:00:00");return date.toLocaleDateString(undefined,{month:"short",day:"numeric"})}
function render(){
 const total=tasks.length,done=tasks.filter(t=>t.status==="done").length,active=tasks.filter(t=>t.status==="progress").length,pct=total?Math.round(done/total*100):0;
 $("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
 $("allCount").textContent=total;$("activeCount").textContent=active;$("doneCount").textContent=done;
 $("progressPercent").textContent=pct+"%";$("progressBar").style.width=pct+"%";$("progressText").textContent=done+" of "+total+" tasks completed";
 const q=$("search").value.trim().toLowerCase(),status=$("statusFilter").value,area=$("areaFilter").value;
 const shown=tasks.filter(t=>(!q||(t.title+" "+t.notes+" "+t.category).toLowerCase().includes(q))&&(status==="all"||t.status===status)&&(area==="all"||t.category===area)).sort((a,b)=>(a.status==="done")-(b.status==="done")||(a.due||"9999").localeCompare(b.due||"9999")||b.created-a.created);
 $("visibleCount").textContent=shown.length+" ITEMS";
 $("taskList").innerHTML=shown.map(t=>`<article class="task ${t.status==="done"?"completed":""}"><button class="check" data-toggle="${t.id}" aria-label="Toggle completed">${t.status==="done"?"✓":""}</button><div class="task-main"><div class="task-name">${esc(t.title)}</div>${t.notes?`<p class="task-notes">${esc(t.notes)}</p>`:""}<div class="meta"><span class="pill">${esc(t.category)}</span><span class="pill priority-${t.priority}">${t.priority} priority</span><span class="pill">◷ ${dateLabel(t.due)}</span></div></div><div class="task-side"><select data-status="${t.id}" aria-label="Task status"><option value="todo" ${t.status==="todo"?"selected":""}>To do</option><option value="progress" ${t.status==="progress"?"selected":""}>In progress</option><option value="done" ${t.status==="done"?"selected":""}>Completed</option></select><div class="actions"><button data-edit="${t.id}">Edit</button><button data-delete="${t.id}">Delete</button></div></div></article>`).join("");
 $("emptyState").hidden=shown.length>0;
}
function reset(){editing=null;$("taskForm").reset();$("formHeading").textContent="New task";$("saveTask").innerHTML='Add to my day <span>↗</span>';$("cancelEdit").hidden=true}
$("taskForm").addEventListener("submit",e=>{e.preventDefault();const title=$("taskTitle").value.trim();if(!title)return;const old=tasks.find(t=>t.id===editing);const task={id:editing||((crypto.randomUUID&&crypto.randomUUID())||String(Date.now())),title,notes:$("taskNotes").value.trim(),due:$("taskDate").value,priority:$("taskPriority").value,category:$("taskCategory").value,status:old?.status||"todo",created:old?.created||Date.now()};if(editing)tasks=tasks.map(t=>t.id===editing?task:t);else tasks.push(task);persist();reset();render()});
$("cancelEdit").addEventListener("click",reset);
$("taskList").addEventListener("click",e=>{const id=e.target.dataset.toggle||e.target.dataset.edit||e.target.dataset.delete;if(!id)return;const t=tasks.find(x=>x.id===id);if(!t)return;if(e.target.dataset.toggle){t.status=t.status==="done"?"todo":"done";persist();render()}else if(e.target.dataset.edit){editing=id;$("taskTitle").value=t.title;$("taskNotes").value=t.notes;$("taskDate").value=t.due;$("taskPriority").value=t.priority;$("taskCategory").value=t.category;$("formHeading").textContent="Edit task";$("saveTask").textContent="Save changes";$("cancelEdit").hidden=false;$("taskTitle").focus()}else if(e.target.dataset.delete&&confirm("Delete this task?")){tasks=tasks.filter(x=>x.id!==id);if(editing===id)reset();persist();render()}});
$("taskList").addEventListener("change",e=>{const id=e.target.dataset.status;if(!id)return;const t=tasks.find(x=>x.id===id);if(t){t.status=e.target.value;persist();render()}});
["search","statusFilter","areaFilter"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",render));
render();