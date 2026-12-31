import { api } from "../../lib/axios";
import { DEMO_BRANCH_ID, makeId, readCollection, writeCollection } from "../../lib/localDemoStore";

export type ActivityStatus = "DRAFT" | "PUBLISHED" | "COMPLETED" | "CANCELLED";
export interface Activity { id:string; title:string; description?:string|null; category:string; startAt:string; endAt?:string|null; venue?:string|null; organizer?:string|null; targetAudience?:string|null; branchId?:string|null; status:ActivityStatus; createdAt?:string; updatedAt?:string }
export interface BranchOption { id:string; name:string; code?:string|null; organizationId?:string; organization?:{id:string;name:string} }
export interface ActivityInput { title:string; description?:string; category:string; startAt:string; endAt?:string; venue?:string; organizer?:string; targetAudience?:string; branchId?:string; status?:ActivityStatus }
export interface ActivityListParams { search?:string; status?:ActivityStatus; category?:string; page?:number; limit?:number }
export interface ActivityDashboard { totalActivities:number; published:number; drafts:number; completed:number; cancelled:number }
const KEY="school_demo_activities_v1";
function all():Activity[]{return readCollection<Activity>(KEY,[])}
function save(items:Activity[]){writeCollection(KEY,items)}
export async function getBranches():Promise<BranchOption[]>{
  try { const {data}=await api.get("/branches"); const p=data?.data; const list=Array.isArray(p)?p:(p?.branches??p?.items??[]); if(list.length)return list; } catch {}
  return readCollection<BranchOption>("school_demo_branches_v1",[{id:DEMO_BRANCH_ID,name:"Main Branch",code:"MAIN"}]);
}
export async function getActivityDashboard():Promise<ActivityDashboard>{const a=all();return {totalActivities:a.length,published:a.filter(x=>x.status==="PUBLISHED").length,drafts:a.filter(x=>x.status==="DRAFT").length,completed:a.filter(x=>x.status==="COMPLETED").length,cancelled:a.filter(x=>x.status==="CANCELLED").length}}
export async function getActivities(params:ActivityListParams={}){let a=all();const q=params.search?.toLowerCase().trim();if(q)a=a.filter(x=>`${x.title} ${x.category} ${x.venue??""}`.toLowerCase().includes(q));if(params.status)a=a.filter(x=>x.status===params.status);if(params.category)a=a.filter(x=>x.category===params.category);a.sort((x,y)=>y.startAt.localeCompare(x.startAt));const page=params.page??1,limit=params.limit??100;return {activities:a.slice((page-1)*limit,page*limit),pagination:{page,limit,total:a.length,totalPages:Math.ceil(a.length/limit)}}}
export async function getActivity(id:string){const a=all().find(x=>x.id===id);if(!a)throw new Error("Activity not found");return a}
export async function createActivity(input:ActivityInput){const now=new Date().toISOString();const item:Activity={...input,id:makeId(),status:input.status??"DRAFT",createdAt:now,updatedAt:now};save([...all(),item]);return item}
export async function updateActivity(id:string,input:Partial<ActivityInput>){const items=all();const i=items.findIndex(x=>x.id===id);if(i<0)throw new Error("Activity not found");items[i]={...items[i],...input,updatedAt:new Date().toISOString()};save(items);return items[i]}
export async function updateActivityStatus(id:string,status:ActivityStatus){return updateActivity(id,{status})}
