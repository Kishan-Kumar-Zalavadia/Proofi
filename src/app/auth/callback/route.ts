import { NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
export async function GET(request: Request){const url=new URL(request.url); const code=url.searchParams.get("code"); const requested=url.searchParams.get("next")||"/dashboard"; const destination=requested.startsWith("/")&&!requested.startsWith("//")?requested:"/dashboard"; const jar=await cookies();
 if(code&&process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY){const client=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{cookies:{getAll:()=>jar.getAll(),setAll:(all:{name:string;value:string;options:CookieOptions}[])=>all.forEach(({name,value,options})=>jar.set(name,value,options))}});await client.auth.exchangeCodeForSession(code);}
 return NextResponse.redirect(new URL(destination,url.origin));}
